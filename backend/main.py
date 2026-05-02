from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel
from typing import List, Optional
import datetime
import sqlite3
import os

app = FastAPI(title="Sentinel Security Backend")

# Database Setup
DB_PATH = "sentinel_security.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS telemetry (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT,
            data TEXT,
            timestamp DATETIME
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source TEXT,
            severity TEXT,
            message TEXT,
            timestamp DATETIME
        )
    ''')
    conn.commit()
    conn.close()

init_db()

class TelemetryData(BaseModel):
    type: str
    data: dict
    timestamp: str

class AlertData(BaseModel):
    source: str
    severity: str
    message: str

@app.post("/api/telemetry")
async def receive_telemetry(data: TelemetryData):
    print(f"Received Telemetry: {data.type}")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('INSERT INTO telemetry (type, data, timestamp) VALUES (?, ?, ?)',
                   (data.type, str(data.data), data.timestamp))
    conn.commit()
    conn.close()
    return {"status": "success"}

@app.post("/api/alerts")
async def receive_alert(alert: AlertData):
    print(f"ALERT: [{alert.severity}] {alert.message}")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('INSERT INTO alerts (source, severity, message, timestamp) VALUES (?, ?, ?, ?)',
                   (alert.source, alert.severity, alert.message, datetime.datetime.now().isoformat()))
    conn.commit()
    conn.close()
    return {"status": "logged"}

@app.get("/api/logs")
async def get_logs():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM telemetry ORDER BY timestamp DESC LIMIT 100')
    telemetry = [dict(row) for row in cursor.fetchall()]
    cursor.execute('SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 100')
    alerts = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return {"telemetry": telemetry, "alerts": alerts}

@app.get("/api/status")
async def get_status():
    # Return mock system metrics for the dashboard
    import random
    return {
        "cpu": f"{random.randint(5, 25)}%",
        "memory": f"{random.randint(100, 500)} MB",
        "container_status": "Running",
        "network_usage": f"{random.randint(1, 10)} KB/s"
    }

@app.post("/api/security/scan")
async def run_scan(request: Request):
    body = await request.json()
    workspace = body.get("workspace", "unknown")
    # Simulate a scan
    print(f"Running security scan on: {workspace}")
    return {"status": "complete", "vulnerabilities_found": 0}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
