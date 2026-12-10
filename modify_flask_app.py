import re

# Read the file
with open('backend/flask_app.py', 'r') as f:
    content = f.read()

# Find the location to insert the users table creation (after the SQLite tare_photo migration, before conn.commit())
# We need to add it in both the postgres and sqlite branches, then before conn.commit()

# The pattern to find:
old_code = '''        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute(\"ALTER TABLE entries ADD COLUMN tare_photo TEXT\")
        except sqlite3.OperationalError:
            pass  # Column already exists
    
    conn.commit()
    conn.close()'''

new_code = '''        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute(\"ALTER TABLE entries ADD COLUMN tare_photo TEXT\")
        except sqlite3.OperationalError:
            pass  # Column already exists
    
    # Create users table (for both PostgreSQL and SQLite)
    if DB_TYPE == \"postgres\":
        cursor.execute(\"\"\"
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'operator',
                pin TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        \"\"\")
    else:
        cursor.execute(\"\"\"
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'operator',
                pin TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        \"\"\")
        
        # Add default users if table is empty
        cursor.execute(\"SELECT COUNT(*) as cnt FROM users\")
        if cursor.fetchone()[\"cnt\"] == 0:
            import uuid
            from datetime import datetime
            now = datetime.now().isoformat()
            cursor.execute(\"\"\"
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            \"\"\", (str(uuid.uuid4()), \"Operator 1\", \"operator\", \"1234\", now, now))
            cursor.execute(\"\"\"
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            \"\"\", (str(uuid.uuid4()), \"Admin\", \"admin\", \"admin123\", now, now))

    conn.commit()
    conn.close()'''

if old_code in content:
    content = content.replace(old_code, new_code)
    with open('backend/flask_app.py', 'w') as f:
        f.write(content)
    print('Successfully added users table to init_db()')
else:
    print('Could not find the target code block')
    # Print the area around the target for debugging
    idx = content.find('Migration: Add tare_photo')
    if idx >= 0:
        print('Found at index:', idx)
        print(content[idx:idx+500])
