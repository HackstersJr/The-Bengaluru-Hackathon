from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
import datetime
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class AlertData(BaseModel):
    title: str
    description: str
    severity: str
    category: str
    metadata: dict

class TelemetryData(BaseModel):
    cpu_usage: float
    active_shells: int = 0

def init_db():
    conn = sqlite3.connect('sentinel_security.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            description TEXT,
            severity TEXT,
            category TEXT,
            metadata TEXT,
            timestamp TEXT
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS active_sessions (
            pid INTEGER PRIMARY KEY,
            type TEXT,
            cmd TEXT,
            start_time TEXT
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS telemetry (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cpu_usage REAL,
            active_shells INTEGER,
            timestamp TEXT
        )
    ''')
    conn.commit()
    conn.close()

@app.on_event("startup")
async def startup_event():
    init_db()

@app.post("/api/alerts")
async def receive_alert(alert: AlertData):
    conn = sqlite3.connect('sentinel_security.db')
    cursor = conn.cursor()
    
    # Audit log
    cursor.execute('INSERT INTO alerts (title, description, severity, category, metadata, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
                   (alert.title, alert.description, alert.severity, alert.category, json.dumps(alert.metadata), datetime.datetime.now().isoformat()))
    
    # Session lifecycle management
    if "Opened" in alert.title and alert.metadata.get('pid'):
        cursor.execute('INSERT OR REPLACE INTO active_sessions (pid, type, cmd, start_time) VALUES (?, ?, ?, ?)',
                       (alert.metadata['pid'], alert.metadata.get('type', 'SYSTEM'), alert.description, datetime.datetime.now().strftime("%H:%M:%S")))
    elif "Closed" in alert.title and alert.metadata.get('pid'):
        cursor.execute('DELETE FROM active_sessions WHERE pid = ?', (alert.metadata['pid'],))
        
    conn.commit()
    conn.close()
    return {"status": "ok"}

@app.post("/api/telemetry")
async def receive_telemetry(data: TelemetryData):
    conn = sqlite3.connect('sentinel_security.db')
    cursor = conn.cursor()
    cursor.execute('INSERT INTO telemetry (cpu_usage, active_shells, timestamp) VALUES (?, ?, ?)',
                   (data.cpu_usage, data.active_shells, datetime.datetime.now().isoformat()))
    conn.commit()
    conn.close()
    return {"status": "ok"}

@app.get("/api/active-sessions")
async def get_active_sessions():
    conn = sqlite3.connect('sentinel_security.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM active_sessions')
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/api/alerts")
async def get_alerts():
    conn = sqlite3.connect('sentinel_security.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM alerts ORDER BY id DESC LIMIT 50')
    rows = cursor.fetchall()
    conn.close()
    return [{"time": r['timestamp'][11:19], "title": r['title'], "desc": r['description'], "severity": r['severity'], "category": r['category'], "metadata": r['metadata']} for r in rows]

@app.get("/api/telemetry")
async def get_telemetry():
    conn = sqlite3.connect('sentinel_security.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM telemetry ORDER BY id DESC LIMIT 20')
    rows = cursor.fetchall()
    conn.close()
    return [{"cpu_usage": r['cpu_usage'], "active_shells": r['active_shells'], "time": r['timestamp']} for r in rows]

if __name__ == "__main__":
    port = int(os.getenv("SENTINEL_PORT", 7331))
    print(f"Starting Sentinel backend on port {port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
