import sqlite3

conn = sqlite3.connect('sessions.db')
cur = conn.cursor()
cur.execute('SELECT recap FROM meetings WHERE id = "7e7bdc7e-b129-45dd-824e-246d6f88845d"')
recap = cur.fetchone()[0]
print(f"Recap:\n{recap}")
conn.close()
