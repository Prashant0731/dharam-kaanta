import re

# Read the file with newline='' to preserve CRLF
with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Fix 1: Multi-line SQL strings (triple quotes) in cursor.execute
# Pattern: cursor.execute("""SQL with %s""", params)
def replace_in_triple_sql(match):
    prefix = match.group(1)
    sql = match.group(2)
    suffix = match.group(3)
    if '%s' in sql:
        parts = sql.split('%s')
        new_sql = ('\' + get_placeholder() + \'').join(parts)
        return prefix + new_sql + suffix
    return match.group(0)

pattern = r'(cursor\.execute\(""")([\s\S]*?%s[\s\S]*?)(""",)'
content = re.sub(pattern, replace_in_triple_sql, content)

# Fix 2: f-strings in update_entry that build update fields
# Pattern: update_fields.append(f"{field} = %s")
content = content.replace('update_fields.append(f"{field} = %s")', 'update_fields.append(f"{field} = " + get_placeholder())')

# Fix 3: Hardcoded %s in update_entry field appends
content = content.replace('update_fields.append("net = %s")', 'update_fields.append("net = " + get_placeholder())')
content = content.replace('update_fields.append("money = %s")', 'update_fields.append("money = " + get_placeholder())')
content = content.replace('update_fields.append("updated_at = %s")', 'update_fields.append("updated_at = " + get_placeholder())')

# Fix 4: Dynamic query building in export_data
content = content.replace('query += " AND vehicle ILIKE %s"', 'query += " AND vehicle ILIKE " + get_placeholder()')
content = content.replace('query += " AND created_at >= %s"', 'query += " AND created_at >= " + get_placeholder()')
content = content.replace('query += " AND created_at <= %s"', 'query += " AND created_at <= " + get_placeholder()')

# Fix 5: The get_stats saved query
content = content.replace('cursor.execute("SELECT COUNT(*) FROM entries WHERE saved = %s", (True if DB_TYPE == "postgres" else 1,))', 
    'cursor.execute("SELECT COUNT(*) FROM entries WHERE saved = " + get_placeholder(), (True if DB_TYPE == "postgres" else 1,))')

# Write back with newline='' to preserve CRLF
with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Fix 2 applied successfully")
