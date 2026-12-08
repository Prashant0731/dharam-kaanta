import re

# Read the file with newline='' to preserve CRLF
with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Pattern to find cursor.execute with %s placeholders
# We need to replace %s with the result of get_placeholder()

def fix_sql_placeholders(content):
    """Replace %s placeholders in SQL queries with get_placeholder() calls"""
    
    # Find all cursor.execute calls and fix their SQL strings
    # Pattern: cursor.execute("SQL with %s", params)
    
    def replace_in_sql(match):
        prefix = match.group(1)  # cursor.execute("
        sql = match.group(2)     # the SQL string
        suffix = match.group(3)  # ", params)
        
        # Replace %s with ' + get_placeholder() + '
        if '%s' in sql:
            parts = sql.split('%s')
            new_sql = ('\' + get_placeholder() + \'').join(parts)
            return prefix + new_sql + suffix
        return match.group(0)
    
    # Pattern to match cursor.execute("SQL", ...) where SQL contains %s
    pattern = r'(cursor\.execute\(")([^"]*%s[^"]*)(",)'
    content = re.sub(pattern, replace_in_sql, content)
    
    # Handle f-strings with placeholders
    def replace_in_fstring(match):
        prefix = match.group(1)
        sql = match.group(2)
        suffix = match.group(3)
        if '%s' in sql:
            parts = sql.split('%s')
            new_sql = ('\' + get_placeholder() + \'').join(parts)
            return prefix + new_sql + suffix
        return match.group(0)
    
    pattern = r'(cursor\.execute\(f")([^"]*%s[^"]*)(",)'
    content = re.sub(pattern, replace_in_fstring, content)
    
    return content

# Also handle the placeholders in the bulk_create query where placeholders are built dynamically
content = content.replace('",".join(["%s"] * len(created_ids))', '",".join([get_placeholder()] * len(created_ids))')

# Apply the main fix
content = fix_sql_placeholders(content)

# Write back with newline='' to preserve CRLF
with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Fix applied successfully")
