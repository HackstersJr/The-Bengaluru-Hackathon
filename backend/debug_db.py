import sqlite3
import os

DB_PATH = r"d:\The-Bengaluru-AI-Hackathon\backend\sentinel_security.db"

if not os.path.exists(DB_PATH):
    print(f"DB NOT FOUND AT {DB_PATH}")
else:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print("--- RECENT TELEMETRY ---")
    cursor.execute("SELECT * FROM telemetry ORDER BY id DESC LIMIT 5")
    for row in cursor.fetchall():
        print(row)
        
    print("\n--- RECENT ALERTS (SHELLS) ---")
    cursor.execute("SELECT * FROM alerts ORDER BY id DESC LIMIT 10")
    for row in cursor.fetchall():
        print(row)
        
    conn.close()
