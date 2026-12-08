with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Add tare_photo migration to init_db for PostgreSQL (after tyre_type migration)
old_postgres = '''        # Migration: Add tyre_type column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tyre_type TEXT DEFAULT 'Radial'")
        except Exception:
            pass  # Column already exists
    else:'''

new_postgres = '''        # Migration: Add tyre_type column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tyre_type TEXT DEFAULT 'Radial'")
        except Exception:
            pass  # Column already exists
        
        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tare_photo TEXT")
        except Exception:
            pass  # Column already exists
    else:'''

content = content.replace(old_postgres, new_postgres)

# Add tare_photo migration to init_db for SQLite (after tyre_type migration)
old_sqlite = '''        # Migration: Add tyre_type column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN tyre_type TEXT DEFAULT 'Radial'")
        except sqlite3.OperationalError:
            pass  # Column already exists
    
    conn.commit()'''

new_sqlite = '''        # Migration: Add tyre_type column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN tyre_type TEXT DEFAULT 'Radial'")
        except sqlite3.OperationalError:
            pass  # Column already exists
        
        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN tare_photo TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists
    
    conn.commit()'''

content = content.replace(old_sqlite, new_sqlite)

with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Fixed tare_photo migration")
