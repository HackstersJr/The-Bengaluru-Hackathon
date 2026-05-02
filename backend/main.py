"""Sentinel Backend — FastAPI server with WebSocket event stream."""
import asyncio
import os
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from guardrail import analyze_input
from classifier import preload as preload_model
from state import AppState

load_dotenv()

# ---------------------------------------------------------------------------
# WebSocket connection manager
# ---------------------------------------------------------------------------

class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, data: dict):
        dead = []
        for ws in self.active:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()
state = AppState()
_start_time = datetime.now(timezone.utc)


# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Kick off model download/load in background so first request isn't slow
    preload_model()
    yield


app = FastAPI(title="Sentinel", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# WebSocket
# ---------------------------------------------------------------------------

@app.websocket("/events")
async def events_ws(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep alive — client can send pings, we just ignore them
            try:
                await asyncio.wait_for(websocket.receive_text(), timeout=30)
            except asyncio.TimeoutError:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket)


# ---------------------------------------------------------------------------
# Request models
# ---------------------------------------------------------------------------

class AnalyzeRequest(BaseModel):
    content: str
    type: str = "PROMPT"
    source: str = "unknown"
    mode: str = "business"
    userId: Optional[str] = None


class DirectEventRequest(BaseModel):
    """Push a pre-formed event (bypasses guardrail — for demo simulator)."""
    id: Optional[str] = None
    timestamp: Optional[str] = None
    mode: str = "business"
    type: str
    source: str
    content: str
    riskLevel: str
    category: Optional[str] = None
    action: str
    guardrailReason: Optional[str] = None
    userId: Optional[str] = None


# ---------------------------------------------------------------------------
# REST endpoints
# ---------------------------------------------------------------------------

@app.get("/api/status")
async def get_status():
    import classifier
    uptime = int((datetime.now(timezone.utc) - _start_time).total_seconds())
    model_ready = classifier._pipeline is not None
    return {
        "isRunning": True,
        "mode": os.getenv("SENTINEL_MODE", "business"),
        "guardrailModel": "hybrid:rules+deberta-v3-injection",
        "modelReady": model_ready,
        "uptime": uptime,
        "connectedClients": len(manager.active),
    }


@app.get("/api/guardrail/status")
async def guardrail_status():
    import classifier
    return {
        "rulesEngine": "ready",
        "mlModel": classifier.MODEL_ID,
        "mlReady": classifier._pipeline is not None,
        "mlError": classifier._load_error,
    }


@app.get("/api/users")
async def get_users():
    return state.get_users()


@app.post("/api/users/{user_id}/block")
async def block_user(user_id: str):
    user = state.block_user(user_id)
    if not user:
        raise HTTPException(404, "User not found")
    await manager.broadcast({"type": "USER_UPDATE", "user": user})
    return user


@app.post("/api/users/{user_id}/unblock")
async def unblock_user(user_id: str):
    user = state.unblock_user(user_id)
    if not user:
        raise HTTPException(404, "User not found")
    await manager.broadcast({"type": "USER_UPDATE", "user": user})
    return user


@app.get("/api/events")
async def get_events(
    mode: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    minRisk: Optional[str] = None,
):
    return state.get_events(mode=mode, min_risk=minRisk, limit=limit, offset=offset)


@app.get("/api/container/status")
async def container_status():
    uptime = int((datetime.now(timezone.utc) - _start_time).total_seconds())
    return {
        "name": "sentinel-dev-container-01",
        "projectName": "relaticle",
        "status": "running",
        "uptimeSeconds": uptime,
        "agentName": "claude-code-agent",
    }


@app.post("/api/analyze")
async def analyze(req: AnalyzeRequest):
    """
    Core guardrail endpoint. Receives content, runs Claude analysis,
    stores the event, and broadcasts it to all WebSocket clients.
    """
    result = analyze_input(req.content, req.type)

    event = {
        "id": f"evt_{uuid.uuid4().hex[:10]}",
        "timestamp": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "mode": req.mode,
        "type": req.type,
        "source": req.source,
        "content": req.content,
        "riskLevel": result["riskLevel"],
        "category": result.get("category"),
        "action": result["action"],
        "guardrailReason": result.get("explanation"),
        "userId": req.userId,
    }

    state.add_event(event)
    await manager.broadcast(event)
    return event


@app.post("/api/events/push")
async def push_event(req: DirectEventRequest):
    """
    Push a pre-formed event directly (used by the demo simulator).
    Does NOT call the guardrail — the event is already classified.
    """
    event = {
        "id": req.id or f"evt_{uuid.uuid4().hex[:10]}",
        "timestamp": req.timestamp or datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "mode": req.mode,
        "type": req.type,
        "source": req.source,
        "content": req.content,
        "riskLevel": req.riskLevel,
        "category": req.category,
        "action": req.action,
        "guardrailReason": req.guardrailReason,
        "userId": req.userId,
    }
    state.add_event(event)
    await manager.broadcast(event)
    return event


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    port = int(os.getenv("SENTINEL_PORT", 7331))
    print(f"Starting Sentinel backend on port {port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
