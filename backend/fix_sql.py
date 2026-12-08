import re

with open('flask_app.py', 'r') as f:
    content = f.read()

# First, add a helper function after the DB_TYPE definition
placeholder_func = '''
def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"
'''

# Add the helper function after the DB_TYPE/DB_PATH definition (around line 45)
content = content.replace(
    "def init_db():",
    placeholder_func + "\ndef init_db():"
)

# Now fix all the queries to use get_placeholder() instead of hardcoded %s

# For the get_entries function
content = content.replace(
    '''query = "SELECT * FROM entries WHERE 1=1"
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
      
      query += " ORDER BY created_at DESC LIMIT %s OFFSET %s"''',
    '''query = "SELECT * FROM entries WHERE 1=1"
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
      
      query += f" ORDER BY created_at DESC LIMIT {ph} OFFSET {ph}"'''
)

# Fix get_entry
content = content.replace(
    'cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# Fix create_entry INSERT
content = content.replace(
    '''cursor.execute("""
        INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (entry_id, data["sno"], data.get("tyre_type", "Radial"), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))''',
    '''ph = get_placeholder()
    cursor.execute(f"""
        INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
        VALUES ({ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph})
    """, (entry_id, data["sno"], data.get("tyre_type", "Radial"), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))'''
)

# Fix get_entry in create_entry
content = content.replace(
    'cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# Fix update_entry
content = content.replace(
    'existing = cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,)).fetchone()',
    'existing = cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,)).fetchone()'
)

content = content.replace(
    '''cursor.execute(f"UPDATE entries SET {', '.join(update_fields)} WHERE id = %s", params)''',
    '''cursor.execute(f"UPDATE entries SET {', '.join(update_fields)} WHERE id = {get_placeholder()}", params)'''
)

content = content.replace(
    'cursor.execute("SELECT * FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"SELECT * FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# Fix delete_entry
content = content.replace(
    'cursor.execute("DELETE FROM entries WHERE id = %s", (entry_id,))',
    'cursor.execute(f"DELETE FROM entries WHERE id = {get_placeholder()}", (entry_id,))'
)

# Fix bulk_create
content = content.replace(
    '''cursor.execute("""
            INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (entry_id, entry["sno"], entry.get("tyre_type", "Radial"), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), entry.get("tarePhoto"), False, now, now))''',
    '''ph = get_placeholder()
            cursor.execute(f"""
            INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at)
            VALUES ({ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph})
        """, (entry_id, entry["sno"], entry.get("tyre_type", "Radial"), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), entry.get("tarePhoto"), False, now, now))'''
)

# Fix bulk_create SELECT
content = content.replace(
    'placeholders = ",".join(["%s"] * len(created_ids))',
    'placeholders = ",".join([get_placeholder()] * len(created_ids))'
)

# Fix get_stats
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

# Fix export_data
content = content.replace(
    '''query = "SELECT * FROM entries WHERE 1=1"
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
    
    query += " ORDER BY created_at DESC"''',
    '''query = "SELECT * FROM entries WHERE 1=1"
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
)

# Fix sheets_sync
content = content.replace(
    'cursor.execute("SELECT * FROM entries ORDER BY created_at DESC")',
    'cursor.execute(f"SELECT * FROM entries ORDER BY created_at DESC")'
)

with open('flask_app.py', 'w') as f:
    f.write(content)

print('SQL placeholders fixed successfully!')
