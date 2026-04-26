import sqlite3
import datetime

conn = sqlite3.connect('c:/Users/farka/.gemini/antigravity/scratch/meeting-ghost/backend/meetings.db')
cursor = conn.cursor()

cursor.execute("SELECT id, started_at, ended_at, status FROM meetings ORDER BY started_at DESC LIMIT 5")
rows = cursor.fetchall()

print("ID | Started At | Ended At | Status")
print("-" * 60)
for row in rows:
    print(f"{row[0][:8]} | {row[1]} | {row[2]} | {row[3]}")

conn.close()
