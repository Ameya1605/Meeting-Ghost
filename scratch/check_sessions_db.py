import sqlite3
import datetime

db_path = 'c:/Users/farka/.gemini/antigravity/scratch/meeting-ghost/backend/sessions.db'
try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    print(f"Tables in {db_path}:", cursor.fetchall())
    
    cursor.execute("SELECT id, started_at, ended_at, status FROM meetings ORDER BY started_at DESC LIMIT 5")
    rows = cursor.fetchall()

    print("ID | Started At | Ended At | Status")
    print("-" * 60)
    for row in rows:
        print(f"{row[0][:8]} | {row[1]} | {row[2]} | {row[3]}")
    conn.close()
except Exception as e:
    print(f"Error checking {db_path}: {e}")
