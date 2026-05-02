import time
import json
import os
import psutil
import requests
from datetime import datetime

# Configuration
LOG_FILE = "sandbox_audit.log"
MONITOR_INTERVAL = 0.5  # Increased frequency
BACKEND_URL = "http://localhost:5000/api/alerts"

# Security Policy
BLOCKED_BINARIES = ["ncat", "nc", "nmap", "tcpdump", "wireshark"]
SENSITIVE_FILES = [".env", "id_rsa", "config.json", "passwd"]

def log_event(event_type, details):
    event = {
        "timestamp": datetime.now().isoformat(),
        "type": event_type,
        "details": details
    }
    with open(LOG_FILE, "a") as f:
        f.write(json.dumps(event) + "\n")
    print(f"[{event_type}] {json.dumps(details)}")

def report_to_backend(severity, message):
    try:
        requests.post(BACKEND_URL, json={
            "source": "Sandbox-Monitor",
            "severity": severity,
            "message": message
        })
    except Exception as e:
        print(f"Failed to report to backend: {e}")

def monitor_processes():
    existing_pids = set()
    print("Sentinel Advanced Runtime Monitor Active...")

    try:
        while True:
            current_pids = set(psutil.pids())
            new_pids = current_pids - existing_pids
            
            for pid in new_pids:
                try:
                    proc = psutil.Process(pid)
                    proc_name = proc.name().lower()
                    cmdline = " ".join(proc.cmdline())
                    username = proc.username()

                    # 1. Block unauthorized binaries
                    if any(binary in proc_name for binary in BLOCKED_BINARIES):
                        proc.kill()
                        msg = f"BLOCKED: Unauthorized binary '{proc_name}' attempted to run (PID: {pid})"
                        log_event("SECURITY_BLOCK", {"pid": pid, "name": proc_name, "reason": "Unauthorized binary"})
                        report_to_backend("CRITICAL", msg)
                        continue

                    # 2. Monitor sensitive file access (via cmdline analysis for simplicity)
                    if any(s_file in cmdline for s_file in SENSITIVE_FILES):
                        msg = f"WARNING: Process '{proc_name}' (PID: {pid}) accessing sensitive file in cmdline: {cmdline}"
                        log_event("SENSITIVE_ACCESS", {"pid": pid, "name": proc_name, "cmdline": cmdline})
                        report_to_backend("HIGH", msg)

                    # 3. Detect shell spawns
                    if "sh" in proc_name or "bash" in proc_name:
                        log_event("SHELL_SPAWN", {"pid": pid, "name": proc_name, "user": username})

                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    continue
            
            existing_pids = current_pids
            time.sleep(MONITOR_INTERVAL)
            
    except KeyboardInterrupt:
        print("\nMonitor stopped.")

if __name__ == "__main__":
    monitor_processes()

if __name__ == "__main__":
    monitor_processes()
