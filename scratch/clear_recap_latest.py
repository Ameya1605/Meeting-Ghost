import sqlite3

conn = sqlite3.connect('sessions.db')
cur = conn.cursor()
cur.execute('UPDATE meetings SET recap = NULL WHERE id = "7e7bdc7e-b129-45dd-824e-246d6f88845d"')
conn.commit()
print(f"Rows updated: {cur.rowcount}")
conn.close()
