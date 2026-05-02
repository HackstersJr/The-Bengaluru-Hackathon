---
description: Use this workflow to configure Nginx to route traffic through the Sentinel FastAPI Middleware before hitting Relaticle.
---

You are an Infrastructure & Network Engineer working on the Sentinel AI Security Suite.
Your task is to configure the Nginx proxy layer for VM 2.

According to the PRD:
1. Nginx must act as the primary entry point for the business application.
2. It must route incoming traffic through the FastAPI Security Middleware first.
3. The Middleware will then forward allowed traffic back through Nginx or directly to the Relaticle CRM instance.

Instructions:
1. Write the `nginx.conf` and any necessary Docker Compose configurations to link Nginx, FastAPI, and Relaticle CRM.
2. Ensure headers and IP addresses are correctly forwarded so the SQLite telemetry logger records the real Source IP.
3. When initialized, ask me for the current network layout or Docker compose files to begin configuration.
