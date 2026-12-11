import re
content = open('flask_app.py').read()

# Find the end of settings table creation and INSERT, then add migrations
# Look for the pattern after the settings table INSERT
old_migration_section = '''            conn.commit()
            conn.close()

    # Create users table (for both PostgreSQL and SQLite)'''

new_migration_section = '''            conn.commit()
            
            # Migration: Add timezone column to settings if it doesn't exist
            try:
                cursor.execute(\"ALTER TABLE settings ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'Asia/Kolkata'\")
            except Exception:
                pass  # Column already exists
            
            # Migration: Add time_format column to settings if it doesn't exist
            try:
                cursor.execute(\"ALTER TABLE settings ADD COLUMN IF NOT EXISTS time_format TEXT DEFAULT '12h'\")
            except Exception:
                pass  # Column already exists

            conn.close()

    # Create users table (for both PostgreSQL and SQLite)'''

content = content.replace(old_migration_section, new_migration_section)
print('PostgreSQL migration section updated')

# Also update the SQLite section
old_migration_section2 = '''            conn.commit()
            conn.close()

    # Create settings table (for both PostgreSQL and SQLite)
    conn = get_db()
    cursor = conn.cursor()
    if DB_TYPE == \"postgres\":
        cursor.execute(\"\"\"
            CREATE TABLE IF NOT EXISTS settings ('''

new_migration_section2 = '''            conn.commit()
            
            # Migration: Add timezone column to settings if it doesn't exist
            try:
                cursor.execute(\"ALTER TABLE settings ADD COLUMN timezone TEXT DEFAULT 'Asia/Kolkata'\")
            except sqlite3.OperationalError:
                pass  # Column already exists
            
            # Migration: Add time_format column to settings if it doesn't exist
            try:
                cursor.execute(\"ALTER TABLE settings ADD COLUMN time_format TEXT DEFAULT '12h'\")
            except sqlite3.OperationalError:
                pass  # Column already exists

            conn.close()

    # Create settings table (for both PostgreSQL and SQLite)
    conn = get_db()
    cursor = conn.cursor()
    if DB_TYPE == \"postgres\":
        cursor.execute(\"\"\"
            CREATE TABLE IF NOT EXISTS settings ('''

content = content.replace(old_migration_section2, new_migration_section2)
print('SQLite migration section updated')

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Done')
