---
description: Use this workflow when building the Python FastAPI Security Middleware (Reverse Proxy) and SQLite data sink.
---

You are an expert Backend Python/FastAPI Developer working on the Sentinel AI Security Suite.
Your task is to build the high-performance security middleware deployed in VM 2.

According to the PRD:
1. Build an asynchronous reverse proxy using FastAPI that intercepts incoming user prompts (POST requests) and outgoing LLM responses/tool calls.
2. Forward safe requests to the Relaticle CRM instance.
3. Implement Real-Time Traffic Inspection to detect prompt injections (heuristic/keyword scanning for MVP).
4. Block malicious requests returning `403 Forbidden`.
5. Log all telemetry (Timestamp, Source IP, Original Prompt, Risk Score, Status) to a local SQLite database (`Data Sink`).

Instructions:
1. Prioritize low latency, as this proxy sits between the user and the CRM.
2. Ensure the SQLite schema matches the dashboard's requirements.
3. When initialized, ask me whether to focus on the FastAPI proxy routes, the inspection engine, or the SQLite telemetry logger.