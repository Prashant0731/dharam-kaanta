import sqlite3
conn = sqlite3.connect('dharam_kaanta.db')
cursor = conn.cursor()

# Check current columns
cursor.execute('PRAGMA table_info(settings)')
cols = cursor.fetchall()
print('Current columns:')
for col in cols:
    print(f'  {col[1]} ({col[2]})')

# Add timezone column if not exists
try:
    cursor.execute('ALTER TABLE settings ADD COLUMN timezone TEXT DEFAULT \"Asia/Kolkata\"')
    print('Added timezone column')
except Exception as e:
    print(f'timezone column: {e}')

# Add time_format column if not exists
try:
    cursor.execute('ALTER TABLE settings ADD COLUMN time_format TEXT DEFAULT \"12h\"')
    print('Added time_format column')
except Exception as e:
    print(f'time_format column: {e}')

conn.commit()

# Verify
cursor.execute('PRAGMA table_info(settings)')
cols = cursor.fetchall()
print('Updated columns:')
for col in cols:
    print(f'  {col[1]} ({col[2]})')

conn.close()
