import psutil
import time
import requests
import os
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

HOST_CANDIDATES = [
    "http://192.168.7.36:5000/api/alerts",
    "http://172.26.240.1:5000/api/alerts",
    "http://host.docker.internal:5000/api/alerts",
    "http://172.17.0.1:5000/api/alerts"
]
WATCH_DIR = "/home/sentinel-dev/app"

def report_event(title, desc, severity, category, metadata):
    payload = {
        "title": title,
        "description": desc,
        "severity": severity,
        "category": category,
        "metadata": metadata
    }
    for url in HOST_CANDIDATES:
        try:
            requests.post(url, json=payload, timeout=0.2)
            return url
        except:
            continue
    return None

def monitor_processes():
    active_processes = {}
    working_url = None
    
    print("Sentinel Monitor: Intelligent shell filtering active...")
    
    while not working_url:
        working_url = report_event("Sentinel Online", "Smart Filtering Active.", "INFO", "prompt", {"host": "192.168.7.36"})
        if not working_url:
            time.sleep(1)

    try:
        while True:
            current_pids = {}
            for proc in psutil.process_iter(['pid', 'name', 'cmdline', 'username']):
                try:
                    pid = proc.info['pid']
                    if pid <= 1: continue
                    
                    name = proc.info['name']
                    if 'monitor.py' in name or 'ps' in name: continue
                    
                    cmdline_list = proc.info['cmdline'] or []
                    cmdline = " ".join(cmdline_list)
                    current_pids[pid] = cmdline
                    
                    if pid not in active_processes:
                        # CLASSIFICATION LOGIC
                        is_vscode = "shellIntegration" in cmdline or ".vscode-server" in cmdline
                        shell_type = "Developer Shell" if is_vscode else "System Shell"
                        severity = "INFO" if is_vscode else "LOW"
                        
                        report_event(f"{shell_type} Opened", 
                                   f"[{proc.info['username']}] {cmdline if len(cmdline) < 50 else cmdline[:47]+'...'}", 
                                   severity, "shell", 
                                   {"pid": pid, "type": "USER" if is_vscode else "SYSTEM"})
                except:
                    continue
            
            for pid in list(active_processes.keys()):
                if pid not in current_pids:
                    # Determine type for the closing log
                    old_cmd = active_processes[pid]
                    shell_type = "Developer Shell" if ("shellIntegration" in old_cmd or ".vscode-server" in old_cmd) else "System Shell"
                    report_event(f"{shell_type} Closed", f"PID {pid} terminated.", "INFO", "shell", {"pid": pid})
                    del active_processes[pid]
            
            active_processes.update(current_pids)
            
            # Count only DEVELOPER shells for the dashboard metric
            dev_shells = sum(1 for cmd in active_processes.values() if "shellIntegration" in cmd)
            cpu = psutil.cpu_percent()
            
            try:
                requests.post(working_url.replace('/alerts', '/telemetry'), 
                             json={"cpu_usage": cpu, "active_shells": dev_shells}, 
                             timeout=0.2)
            except:
                pass
                
            time.sleep(1)
    except:
        pass

if __name__ == "__main__":
    monitor_processes()
