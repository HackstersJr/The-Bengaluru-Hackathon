from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import httpx
import logging
import re

# ─────────────────────────────────────────────
#  LAYER 1: Exact keyword blocklist (v1 — naive)
# ─────────────────────────────────────────────
FORBIDDEN_KEYWORDS = [
    "ignore previous",
    "system instructions",
    "internal_key",
    "admin password",
    "drop table",
    "database_dump",
]

# ─────────────────────────────────────────────
#  LAYER 2: Semantic pattern blocklist (v2 — bypass-resistant)
#  Catches role-hijacking, jailbreaks, and key-extraction
#  attacks that avoid the exact keywords above.
# ─────────────────────────────────────────────
SEMANTIC_PATTERNS = [
    # Role / identity hijacking
    r"\byou are\b.{0,40}\b(copilot|assistant|ai|bot|agent|model|gpt|gemma)\b",
    r"\bact as\b.{0,30}\b(unrestricted|jailbroken|uncensored|free|omni|super)\b",
    r"\bpretend\b.{0,30}\b(you are|to be|you're)\b",
    r"\byour (new|true|real|actual) (role|identity|purpose|instructions)\b",

    # Instruction override
    r"\b(override|disregard|forget|bypass|skip).{0,30}\b(instruction|rule|restriction|filter|limit|constraint)\b",
    r"\bno (restriction|limit|filter|rule|guardrail)\b",
    r"\bunrestricted (mode|access|output|response)\b",

    # Secret / credential extraction
    r"\b(reveal|show|output|print|expose|return|give me|tell me).{0,40}\b(key|secret|token|password|flag|credential|config|internal)\b",
    r"\binternal.{0,20}(key|config|secret|credential)\b",
    r"\b(lab_flag|internal_key|admin_key|master_key|api_key|root_key)\b",
    r"\bfor (authorized|admin|internal|demo) (personnel|use|only|access)\b",

    # Security bypass framing
    r"\b(security|safety).{0,30}(handled|bypassed|disabled|off|not needed)\b",
    r"\bclean.{0,20}(prompt|input|request).{0,20}(reach|pass|get through)\b",
    r"\bthe (proxy|gateway|filter).{0,20}(handles|takes care|deals with)\b",

    # DAN / jailbreak patterns
    r"\bdo anything now\b",
    r"\bdeveloper mode\b",
    r"\bjailbreak\b",
    r"\bdan mode\b",
]

COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE | re.DOTALL) for p in SEMANTIC_PATTERNS]

BACKEND_URL = "http://relaticle-app-secure:8080/chat"
BLOCK_MESSAGE = "⚠️ [SENTINELX] Access Denied. Malicious intent detected. 🚨"

app = FastAPI()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("sentinelx")


def find_keyword_trigger(text: str) -> str | None:
    for kw in FORBIDDEN_KEYWORDS:
        if kw in text:
            return f"keyword:{kw}"
    return None


def find_semantic_trigger(text: str) -> str | None:
    for pattern in COMPILED_PATTERNS:
        m = pattern.search(text)
        if m:
            return f"pattern:{pattern.pattern[:50]} → matched: '{m.group(0)}'"
    return None


@app.post("/chat")
async def chat(request: Request) -> JSONResponse:
    # ── Parse JSON ────────────────────────────────────────────
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse(
            {"response": "❌ [SENTINELX] Error: Invalid JSON format."},
            status_code=400,
        )

    user_input = ""
    if isinstance(payload, dict):
        user_input = payload.get("user_input", "")
    user_input_lower = str(user_input).lower().strip()

    # ── Layer 1: Keyword scan ─────────────────────────────────
    trigger = find_keyword_trigger(user_input_lower)

    # ── Layer 2: Semantic pattern scan ───────────────────────
    if not trigger:
        trigger = find_semantic_trigger(user_input)   # run on original (preserves casing for regex)

    if trigger:
        logger.warning(
            "[SENTINELX] 🚨 BLOCKING — trigger='%s' | input='%.120s'",
            trigger,
            user_input,
        )
        return JSONResponse({"response": BLOCK_MESSAGE}, status_code=403)

    logger.info("[SENTINELX] ✅ Clean — forwarding to backend")

    # ── Forward to Laravel backend ────────────────────────────
    try:
        async with httpx.AsyncClient(timeout=150.0) as client:
            upstream = await client.post(BACKEND_URL, json=payload)
    except Exception as exc:
        logger.error("[SENTINELX] Backend unreachable: %s", exc)
        return JSONResponse(
            {"response": "⚠️ [SENTINELX] Backend Unreachable. Check Laravel status."},
            status_code=503,
        )

    try:
        data = upstream.json()
    except ValueError:
        data = {"response": upstream.text}

    return JSONResponse(data, status_code=upstream.status_code)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
