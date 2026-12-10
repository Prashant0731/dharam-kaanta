import sqlite3
c = sqlite3.connect('backend/dharam_kaanta.db')
cur = c.cursor()
cur.execute('PRAGMA table_info(entries)')
print(cur.fetchall())
c.close()
