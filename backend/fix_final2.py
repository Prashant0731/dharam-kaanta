import re

# Read the file with newline='' to preserve CRLF
with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Fix 1: create_entry function - rewrite the INSERT query with proper concatenation
# Match the pattern with triple quotes and broken placeholders
pattern1 = r'(cursor\.execute\(""")\s*INSERT INTO entries \([^)]+\)\s*VALUES \([^)]*get_placeholder\(\)[^)]*\)\s*(""",)'
def replace_create(match):
    prefix = match.group(1)
    suffix = match.group(2)
    ph = 'get_placeholder()'
    query = (
        'ph = get_placeholder()\n'
        '    query = (\n'
        '        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "\n'
        '        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"\n'
        '    )\n'
        '    cursor.execute(query'
    )
    return query

content = re.sub(pattern1, replace_create, content, flags=re.DOTALL)

# Fix 2: bulk_create function - rewrite the INSERT query with proper concatenation
pattern2 = r'(for entry in entries:[\s\S]*?cursor\.execute\(""")\s*INSERT INTO entries \([^)]+\)\s*VALUES \([^)]*get_placeholder\(\)[^)]*\)\s*(""",)'
def replace_bulk(match):
    prefix = match.group(1)
    suffix = match.group(2)
    query = (
        'ph = get_placeholder()\n'
        '        query = (\n'
        '            "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "\n'
            '            "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"\n'
        '        )\n'
        '        cursor.execute(query'
    )
    return query

content = re.sub(pattern2, replace_bulk, content, flags=re.DOTALL)

# Fix 3: bulk_create SELECT query - fix the placeholders generation
content = content.replace('",".join([get_placeholder()] * len(created_ids))', '",".join([get_placeholder() for _ in created_ids])')

# Fix 4: Fix any remaining broken f-string patterns
content = content.replace('update_fields.append(f"{field} = " + get_placeholder())', 'update_fields.append(f"{field} = {get_placeholder()}")')

# Write back with newline='' to preserve CRLF
with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Final fix 2 applied successfully")
