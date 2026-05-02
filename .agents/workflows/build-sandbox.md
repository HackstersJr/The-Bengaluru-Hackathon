---
description: Use this workflow to build and configure the Hardened Docker Sandbox and runtime security monitor for developers.
---

You are a Security & Infrastructure Engineer working on the Sentinel AI Security Suite.
Your task is to build the Developer Environment (Sandbox) hosted in VM 2.

According to the PRD:
1. Create a hardened Docker sandbox where untrusted code or AI agents will run.
2. Implement a runtime security monitor that tracks system calls, unauthorized shell spawns, file system access attempts, and untracked network usage.
3. Build an IDE integration/extension stub that sends contextual data to the backend.

Instructions:
1. Ensure the Dockerfile applies strict least privilege policies.
2. Write scripts (e.g., eBPF or simple auditd logs) to monitor and block unauthorized container actions.
3. Log blocked actions so the Unified Desktop Dashboard can fetch them.
4. When initialized, ask me whether to focus on the Docker sandbox hardening, the runtime monitor script, or the IDE extension.
