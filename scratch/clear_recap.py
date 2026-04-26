import sqlite3

conn = sqlite3.connect('sessions.db')
cur = conn.cursor()
cur.execute('UPDATE meetings SET recap = NULL WHERE id = "9fe1d535-d4c0-4c69-a9a4-b8ff2f6df6b5"')
conn.commit()
print(f"Rows updated: {cur.rowcount}")
conn.close()
