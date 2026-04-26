import sqlite3
from datetime import datetime, timedelta

db_path = 'c:/Users/farka/.gemini/antigravity/scratch/meeting-ghost/backend/sessions.db'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cursor.execute("SELECT id, started_at, ended_at FROM meetings")
rows = cursor.fetchall()

print("Cleaning up database timestamps...")
for row_id, start_str, end_str in rows:
    if not end_str: continue
    
    try:
        # SQLite naive datetimes
        start = datetime.fromisoformat(start_str)
        end = datetime.fromisoformat(end_str)
        
        # If start is clearly ahead of end by more than 4 hours (IST vs UTC)
        if (start - end).total_seconds() > 14400: # 4 hours
            new_start = start - timedelta(hours=5, minutes=30)
            cursor.execute("UPDATE meetings SET started_at = ? WHERE id = ?", (new_start.isoformat(), row_id))
            print(f"Fixed {row_id[:8]}: {start_str} -> {new_start.isoformat()}")
    except Exception as e:
        print(f"Error processing {row_id}: {e}")

conn.commit()
conn.close()
print("Cleanup complete.")
