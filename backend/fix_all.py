import re

with open('flask_app.py', 'r') as f:
    content = f.read()

# 1. Add get_placeholder function before init_db
placeholder_func = '''
def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"
'''

content = content.replace(
    'def init_db():',
    placeholder_func + '\ndef init_db():'
)

# 2. Add tare_photo to PostgreSQL CREATE TABLE
content = content.replace(
    '''gross_photo TEXT,
                  saved BOOLEAN DEFAULT FALSE,''',
    '''gross_photo TEXT,
                 tare_photo TEXT,
                  saved BOOLEAN DEFAULT FALSE,'''
)

# 3. Add tare_photo migration for PostgreSQL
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

# 4. Add tare_photo to SQLite CREATE TABLE
content = content.replace(
    '''gross_photo TEXT,
                  saved INTEGER DEFAULT 0,''',
    '''gross_photo TEXT,
                 tare_photo TEXT,
                  saved INTEGER DEFAULT 0,'''
)

# 5. Add tare_photo migration for SQLite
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

# 6. Add tare_photo to row_to_dict (SQLite dict)
content = content.replace(
    '''"gross_photo": row["gross_photo"],
              "saved": bool(row["saved"]),''',
    '''"gross_photo": row["gross_photo"],
              "tare_photo": row["tare_photo"],
              "saved": bool(row["saved"]),'''
)

# 7. Add tarePhoto to row_to_dict return dict
content = content.replace(
    '''"grossPhoto": d.get("gross_photo") or d.get("grossPhoto"),
          "saved": d.get("saved"),''',
    '''"grossPhoto": d.get("gross_photo") or d.get("grossPhoto"),
          "tarePhoto": d.get("tare_photo") or d.get("tarePhoto"),
          "saved": d.get("saved"),'''
)

# 8. Fix get_entries function - replace the whole query building block
old_get_entries = '''query = "SELECT * FROM entries WHERE 1=1"
      params = []
      
      if search:
          query += " AND vehicle ILIKE %s"
          params.append(f"%{search}%")
      if date_from:
          query += " AND created_at >= %s"
          params.append(date_from)
      if date_to:
          query += " AND created_at <= %s"
          params.append(date_to)
      
      query += " ORDER BY created_at DESC LIMIT %s OFFSET %s"
      params.extend([limit, skip])'''

new_get_entries = '''query = "SELECT * FROM entries WHERE 1=1"
      params = []
      ph = get_placeholder()
      
      if search:
          query += f" AND vehicle ILIKE {ph}"
          params.append(f"%{search}%")
      if date_from:
          query += f" AND created_at >= {ph}"
          params.append(date_from)
      if date_to:
          query += f" AND created_at <= {ph}"
          params.append(date_to)
      
      query += f" ORDER BY created_at DESC LIMIT {ph} OFFSET {ph}"
      params.extend([limit, skip])'''

content = content.replace(old_get_entries, new_get_entries)

# 9. Fix get_entry
content = content.replace(
    'cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# 10. Fix create_entry INSERT
old_create = '''cursor.execute("""
        INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (entry_id, data["sno"], data.get("tyre_type", "Radial"), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))'''

new_create = '''ph = get_placeholder()
    cursor.execute(f"""
        INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
        VALUES ({ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph})
    """, (entry_id, data["sno"], data.get("tyre_type", "Radial"), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))'''

content = content.replace(old_create, new_create)

# 11. Fix the second get_entry in create_entry
content = content.replace(
    'cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# 12. Fix update_entry
content = content.replace(
    'existing = cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,)).fetchone()',
    'existing = cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,)).fetchone()'
)

content = content.replace(
    'cursor.execute(f"UPDATE entries SET {", ".join(update_fields)} WHERE id = %s", params)',
    'cursor.execute(f"UPDATE entries SET {", ".join(update_fields)} WHERE id = {get_placeholder()}", params)'
)

content = content.replace(
    'cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# 13. Fix delete_entry
content = content.replace(
    'cursor.execute("DELETE FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"DELETE FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# 14. Fix bulk_create INSERT
old_bulk = '''cursor.execute("""
            INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (entry_id, entry["sno"], entry.get("tyre_type", "Radial"), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), entry.get("tarePhoto"), False, now, now))'''

new_bulk = '''ph = get_placeholder()
            cursor.execute(f"""
            INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
            VALUES ({ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph})
        """, (entry_id, entry["sno"], entry.get("tyre_type", "Radial"), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), entry.get("tarePhoto"), False, now, now))'''

content = content.replace(old_bulk, new_bulk)

# 15. Fix bulk_create SELECT
content = content.replace(
    'placeholders = ",".join(["%s"] * len(created_ids))',
    'placeholders = ",".join([get_placeholder()] * len(created_ids))'
)

# 16. Fix get_stats
content = content.replace(
    'saved = cursor.execute("SELECT COUNT(*) FROM entries WHERE saved = %s", (True if DB_TYPE == "postgres" else 1,)).fetchone()[0]',
    'saved = cursor.execute(f"SELECT COUNT(*) FROM entries WHERE saved = {get_placeholder()}", (True if DB_TYPE == "postgres" else 1,)).fetchone()[0]'
)

content = content.replace(
    'today = cursor.execute("SELECT COUNT(*) FROM entries WHERE DATE(created_at) = CURRENT_DATE").fetchone()[0]',
    'today = cursor.execute(f"SELECT COUNT(*) FROM entries WHERE DATE(created_at) = CURRENT_DATE").fetchone()[0]'
)

content = content.replace(
    'today = cursor.execute("SELECT COUNT(*) FROM entries WHERE DATE(created_at) = DATE(\\"now\\")").fetchone()[0]',
    'today = cursor.execute(f"SELECT COUNT(*) FROM entries WHERE DATE(created_at) = DATE(\\"now\\")").fetchone()[0]'
)

# 17. Fix export_data
old_export = '''query = "SELECT * FROM entries WHERE 1=1"
    params = []
    
    if vehicle_filter:
        query += " AND vehicle ILIKE %s"
        params.append(f"%{vehicle_filter}%")
    if date_from:
        query += " AND created_at >= %s"
        params.append(date_from)
    if date_to:
        query += " AND created_at <= %s"
        params.append(date_to)
    
    query += " ORDER BY created_at DESC"'''

new_export = '''query = "SELECT * FROM entries WHERE 1=1"
    params = []
    ph = get_placeholder()
    
    if vehicle_filter:
        query += f" AND vehicle ILIKE {ph}"
        params.append(f"%{vehicle_filter}%")
    if date_from:
        query += f" AND created_at >= {ph}"
        params.append(date_from)
    if date_to:
        query += f" AND created_at <= {ph}"
        params.append(date_to)
    
    query += " ORDER BY created_at DESC"'''

content = content.replace(old_export, new_export)

# 18. Fix sheets_sync
content = content.replace(
    'cursor.execute("SELECT * FROM entries ORDER BY created_at DESC")',
    'cursor.execute(f"SELECT * FROM entries ORDER BY created_at DESC")'
)

# 19. Add tare_photo to update_entry fields
content = content.replace(
    'for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "saved"]:',
    'for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "tare_photo", "saved"]:'
)

with open('flask_app.py', 'w') as f:
    f.write(content)

print('All fixes applied successfully!')
