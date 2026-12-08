import re

with open('flask_app.py', 'r') as f:
    content = f.read()

# 1. Add tare_photo to PostgreSQL CREATE TABLE
content = content.replace(
    '''gross_photo TEXT,
                  saved BOOLEAN DEFAULT FALSE,''',
    '''gross_photo TEXT,
                 tare_photo TEXT,
                  saved BOOLEAN DEFAULT FALSE,'''
)

# 2. Add tare_photo migration for PostgreSQL
content = content.replace(
    '''# Migration: Add tyre_type column if it doesn't exist
         try:
             cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tyre_type TEXT DEFAULT 'Radial'")
         except Exception:
             pass  # Column already exists
     else:''',
    '''# Migration: Add tyre_type column if it doesn't exist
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
)

# 3. Add tare_photo to SQLite CREATE TABLE
content = content.replace(
    '''gross_photo TEXT,
                  saved INTEGER DEFAULT 0,''',
    '''gross_photo TEXT,
                 tare_photo TEXT,
                  saved INTEGER DEFAULT 0,'''
)

# 4. Add tare_photo migration for SQLite
content = content.replace(
    '''# Migration: Add tyre_type column if it doesn't exist
         try:
             cursor.execute("ALTER TABLE entries ADD COLUMN tyre_type TEXT DEFAULT 'Radial'")
         except sqlite3.OperationalError:
             pass  # Column already exists
     
     conn.commit()''',
    '''# Migration: Add tyre_type column if it doesn't exist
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
)

# 5. Add tare_photo to row_to_dict (SQLite dict)
content = content.replace(
    '''"gross_photo": row["gross_photo"],
              "saved": bool(row["saved"]),''',
    '''"gross_photo": row["gross_photo"],
              "tare_photo": row["tare_photo"],
              "saved": bool(row["saved"]),'''
)

# 6. Add tarePhoto to row_to_dict return dict
content = content.replace(
    '''"grossPhoto": d.get("gross_photo") or d.get("grossPhoto"),
          "saved": d.get("saved"),''',
    '''"grossPhoto": d.get("gross_photo") or d.get("grossPhoto"),
          "tarePhoto": d.get("tare_photo") or d.get("tarePhoto"),
          "saved": d.get("saved"),'''
)

# 7. Add tare_photo to INSERT statements
content = content.replace(
    '''INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo,
saved, created_at, updated_at)''',
    '''INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo,
saved, created_at, updated_at)'''
)

# 8. Add tare_photo to VALUES in create_entry
content = content.replace(
    '''data.get("vehiclePhoto"), data.get("grossPhoto"), False, now, now''',
    '''data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now'''
)

# 9. Add tare_photo to VALUES in bulk_create
content = content.replace(
    '''entry.get("vehiclePhoto"), entry.get("grossPhoto"), False, now, now''',
    '''entry.get("vehiclePhoto"), entry.get("grossPhoto"), entry.get("tarePhoto"), False, now, now'''
)

# 10. Add tare_photo to update_entry fields
content = content.replace(
    '''for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "saved"]:''',
    '''for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "tare_photo", "saved"]:'''
)

with open('flask_app.py', 'w') as f:
    f.write(content)

print('All changes applied successfully!')
