# Product Requirements Document
## Sentinel AI Security Suite
**Version:** 1.0 (Hackathon Build)
**Last Updated:** May 2026

---

## 1. Product Overview

**Product Name:** Sentinel  
**Tagline:** Real-time defense layer for LLM-powered applications  
**Core Objective:** A desktop application (.exe) that acts as a security monitoring and interception layer for LLM-powered systems — detecting and blocking prompt injection, jailbreak attempts, and data exfiltration in real time, before the LLM ever processes the malicious input.

**Key distinction from a logging tool:** Sentinel intercepts requests *before* they reach the LLM. It is a prevention system, not just an observability dashboard.

---

## 2. The Problem

LLM-powered applications — chatbots, AI agents, CRM assistants — are vulnerable to:
- **Prompt Injection:** Malicious input embedded in user messages or files that hijacks the LLM's behavior
- **Jailbreaks:** Inputs that bypass the LLM's safety guardrails
- **Data Exfiltration:** LLM being manipulated into leaking database content or sensitive records
- **Rogue Agent Behavior (Dev Side):** IDE/CLI agents making unintended system calls, file modifications, or network requests during development

These attacks work across text, file uploads, and API payloads — and they happen in real time.

---

## 3. Target Users

### 3.1 Developer (Sandbox Mode)
Software engineers using AI coding agents (Cursor, GitHub Copilot, Claude Code, etc.) who need visibility into what the agent is actually doing inside their system.

**Pain point:** The agent has shell access, file access, and can make arbitrary tool calls. There is no native way to monitor or sandbox this.

### 3.2 Business Owner (Application Mode)
Owners of LLM-integrated applications (e-commerce chatbots, CRM assistants, support agents) who need to protect their app and database from malicious end-users — without writing any code.

**Pain point:** A rogue user can prompt-inject a chatbot into leaking the entire product database. The business owner has no visibility and no kill switch.

---

## 4. Detection Approach

**Primary mechanism: LLM-as-Guardrail (Secondary Claude Instance)**

Every incoming prompt/request is first routed to a secondary LLM (Claude claude-sonnet-4-20250514 via API) acting as a security classifier before it reaches the application LLM. This guardrail LLM:

1. Analyzes the input for injection patterns, jailbreak structures, and anomalous intent
2. Returns a structured risk assessment: `{ risk_level: "LOW|MEDIUM|HIGH|CRITICAL", category: "...", explanation: "...", action: "ALLOW|WARN|BLOCK" }`
3. If action is BLOCK → request is intercepted, user is flagged, incident is logged
4. If action is WARN → request passes but is highlighted on the dashboard for review
5. If action is ALLOW → request passes through normally

**Why this approach:**
- Handles text, files (content extracted then analyzed), and API payloads uniformly
- Can explain *why* something was flagged (important for demo)
- No custom model training needed
- Works on any input type

**Supporting heuristics (fast pre-filter before LLM guardrail):**
- Known jailbreak pattern regex (e.g., "ignore previous instructions", "DAN mode", "pretend you are")
- Anomalous token length spikes
- Base64/encoded payload detection in user input
- File MIME type vs content mismatch detection

---

## 5. Core Features

### 5.1 Developer Mode (Sandbox Monitoring)
A secure containerized environment that wraps the developer's workflow.

| Feature | Description |
|---|---|
| Container Provisioning | Deploy a Docker container with the developer's project (new or existing) |
| IDE Integration | VS Code Server pre-installed in container; developer uses browser or native VS Code via remote |
| System Call Monitoring | Intercept and log all syscalls made by the AI agent process |
| Shell Command Logging | Every shell command executed by the agent is captured and risk-scored |
| File Access Tracking | Monitor read/write/delete operations on files |
| Port Monitoring | Track which ports are opened/accessed |
| Tool Call Logging | Log all MCP/tool calls made by the agent |
| Anomaly Alerts | Flag unusual patterns (e.g., agent trying to access `/etc/passwd`, exfiltrate SSH keys, curl external IPs) |

### 5.2 Application Mode (Business Owner Monitoring)
A middleware security layer deployed between the end-user and the LLM application.

| Feature | Description |
|---|---|
| Prompt Interception | Every user prompt is routed through the guardrail before reaching the app LLM |
| User Risk Profiling | Each user gets a running risk score based on their request history |
| One-Click Block | Business owner can instantly block a specific user from the dashboard |
| LLM Tool Call Monitoring | Track every tool/function the LLM invokes |
| Database Transaction Monitoring | Log all DB queries triggered by LLM actions |
| API Call Monitoring | Track all outbound API requests made by the application |
| Data Transfer Monitoring | Monitor response payloads for sensitive data patterns (PII, schema info, credentials) |
| Incident Log | Full searchable history of all flagged events |

### 5.3 Unified Dashboard
Single desktop application with mode selector on launch.

| Feature | Description |
|---|---|
| Mode Selector | Choose Developer Mode or Application Mode on startup |
| Live Feed | Real-time event stream with color-coded risk levels |
| Incident Detail View | Click any event to see full context, guardrail reasoning, and action taken |
| User List (App Mode) | Table of all active users with risk scores and block toggle |
| Metrics Overview | Total requests, blocked count, threat categories breakdown |
| Export | Download incident logs as CSV/JSON |

---

## 6. UI/UX Requirements

- **Form factor:** Desktop application (.exe on Windows, installable via Electron)
- **Aesthetic:** Dark theme, terminal/security-tool inspired but refined — not hacker-cliché. Think Vercel dashboard meets Datadog meets a security operations center.
- **Typography:** Monospace for data/logs, clean sans-serif for UI chrome
- **Color language:** 
  - GREEN = safe/allowed
  - AMBER = warning/review
  - RED = blocked/critical
  - Neutral dark background with high contrast
- **Performance feel:** UI must feel instant. Mock data should animate in as if streaming from a live feed.
- **Non-technical usability:** Business owner mode must be understandable without any technical knowledge. Labels like "Blocked Attack" not "HTTP 403 on guardrail intercept."

---

## 7. Prototype Scope (Hackathon)

### Infrastructure
- 2 VMs with containerized applications
- Each VM runs: target application (Relaticle CRM) + DB + LLM
- Sentinel middleware sits in front of both

### Demo Scenarios
**Scenario A — Application Attack:** Rogue user sends a prompt injection to Relaticle's AI chatbot attempting to dump the customer database. Sentinel intercepts, blocks, flags the user, and shows the guardrail's reasoning on the dashboard.

**Scenario B — Developer Attack:** IDE agent (Claude Code / Cursor) attempts to read SSH keys or curl an external IP while "coding." Sentinel's sandbox monitoring captures the syscall/shell command, flags it, and alerts the developer.

### Checkpoint Build (Immediate)
- Fully functional frontend with mock data
- Both modes navigable
- Live feed simulation (mock events streaming in)
- Incident detail panel
- User block/unblock in App Mode
- No real backend needed — all data is mocked

---

## 8. Technical Stack

| Layer | Technology |
|---|---|
| Desktop App | Electron + React |
| Styling | Tailwind CSS |
| State Management | Zustand |
| Mock Data / Simulation | Custom JS event emitter simulating live feed |
| Backend (post-checkpoint) | Node.js / Python FastAPI — to be built by backend teammate |
| Guardrail LLM | Claude claude-sonnet-4-20250514 via Anthropic API |
| Container Infra | Docker — to be built by infra teammate |
| Target Demo App | Relaticle (Laravel + Filament) |

---

## 9. Out of Scope (Hackathon)
- Multi-tenant / cloud-hosted version
- Mobile app
- Custom model fine-tuning
- SSO / enterprise auth
- Billing / subscription management
