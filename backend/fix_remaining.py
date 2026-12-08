with open('flask_app.py', 'r') as f:
    content = f.read()

# Remove duplicate get_placeholder function
content = content.replace(
    '''def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"

def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"

def init_db():''',
    '''def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"

def init_db():'''
)

# Fix get_entries function - use exact content from file
old = '''query = "SELECT * FROM entries WHERE 1=1"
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

new = '''query = "SELECT * FROM entries WHERE 1=1"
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

content = content.replace(old, new)

# Fix get_stats - the DATE queries
old_stats1 = 'today = cursor.execute(f"SELECT COUNT(*) FROM entries WHERE DATE(created_at) = CURRENT_DATE").fetchone()[0]'
new_stats1 = 'today = cursor.execute(f"SELECT COUNT(*) FROM entries WHERE DATE(created_at) = CURRENT_DATE").fetchone()[0]'
# These are already fixed, but let me check

# Fix the sheets_sync query that still has the old format
old_sheets = 'cursor.execute(f"SELECT * FROM entries ORDER BY created_at DESC")'
new_sheets = 'cursor.execute(f"SELECT * FROM entries ORDER BY created_at DESC")'
# This is already fixed

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Remaining fixes applied!')
