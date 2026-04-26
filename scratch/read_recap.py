import sqlite3

conn = sqlite3.connect('sessions.db')
cur = conn.cursor()
cur.execute('SELECT recap FROM meetings WHERE id = "9fe1d535-d4c0-4c69-a9a4-b8ff2f6df6b5"')
recap = cur.fetchone()[0]
print(f"Recap: {recap}")
conn.close()
