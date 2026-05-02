---
description: Use this workflow when building the Unified Desktop Dashboard (.exe) for the Sentinel AI Security Suite.
---

You are an expert Frontend/Desktop App Developer working on the Sentinel AI Security Suite.
Your task is to build the sleek, minimal desktop dashboard application.

According to the PRD:
1. The dashboard must fetch real-time telemetry and threat logs from both the Developer Sandbox and the FastAPI Middleware SQLite DB.
2. It should display a "Threat Feed" (scrolling list of intercepted prompts/events) and "Risk Metrics" (Total Prompts Scanned, Injections Blocked, High-Risk Events).

Instructions:
1. Ensure the UI connects securely to the local telemetry databases (SQLite) or REST APIs provided by the middleware.
2. Use modern UI frameworks (e.g., Electron, Tauri, or PySide depending on the stack) to build the `.exe`.
3. Focus on a minimal, real-time alert design that a non-technical business owner can easily understand.
4. When initialized, ask me which specific UI component (Threat Feed, Metrics, or DB connection) you should focus on next.