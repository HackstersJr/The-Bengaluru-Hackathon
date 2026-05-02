# Sentinel AI Security IDE Extension

This extension provides real-time monitoring and security integration for developers working within the Sentinel AI Security Suite ecosystem.

## Features

- **Activity Monitoring**: Automatically tracks file saves and terminal commands to detect potentially malicious patterns or accidental data leaks.
- **Backend Integration**: Sends telemetry data to the Sentinel backend for centralized analysis.
- **Manual Security Scan**: Trigger a workspace-wide security scan directly from the command palette.
- **Hardened Sandbox Link**: Designed to work in conjunction with the Sentinel Hardened Docker Sandbox.

## Extension Settings

This extension contributes the following settings:

* `sentinel.backendUrl`: Specifies the URL of the Sentinel backend API (default: `http://localhost:5000`).

## Commands

- `Sentinel: Start Monitoring`: Enables real-time activity tracking.
- `Sentinel: Manual Security Check`: Triggers a security scan of the current workspace.

## Installation

1. Open VS Code.
2. Go to the Extensions view (`Ctrl+Shift+X`).
3. Search for "Sentinel AI Security Suite" (if published) or install from the provided source.
4. Configure the `backendUrl` in your settings.
