import re

# Read the file with newline='' to preserve CRLF
with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Fix 1: create_entry function - rewrite the INSERT query with proper concatenation
old_create = '''    cursor.execute("""
        INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at)
        VALUES (' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ')
    """, ('''

new_create = '''    ph = get_placeholder()
    query = (
        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )
    cursor.execute(query, ('''

content = content.replace(old_create, new_create)

# Fix 2: bulk_create function - rewrite the INSERT query with proper concatenation
old_bulk = '''    cursor.execute("""
            INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at)
            VALUES (' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ', ' + get_placeholder() + ')
        """, ('''

new_bulk = '''    ph = get_placeholder()
        query = (
            "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "
            "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
        )
        cursor.execute(query, ('''

content = content.replace(old_bulk, new_bulk)

# Fix 3: bulk_create SELECT query - fix the placeholders generation
old_placeholders = 'placeholders = ",".join([get_placeholder()] * len(created_ids))'
new_placeholders = 'placeholders = ",".join([get_placeholder() for _ in created_ids])'
content = content.replace(old_placeholders, new_placeholders)

# Fix 4: get_entry function
old_get_entry = 'cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))'
if old_get_entry not in content:
    # Check for the broken version
    old_get_entry_broken = 'cursor.execute("SELECT * FROM entries WHERE id = \' + get_placeholder() + \'", (entry_id,))'
    if old_get_entry_broken in content:
        content = content.replace(old_get_entry_broken, old_get_entry)

# Fix 5: delete_entry function
old_delete = 'cursor.execute("DELETE FROM entries WHERE id = " + get_placeholder(), (entry_id,))'
if old_delete not in content:
    old_delete_broken = 'cursor.execute("DELETE FROM entries WHERE id = \' + get_placeholder() + \'", (entry_id,))'
    if old_delete_broken in content:
        content = content.replace(old_delete_broken, old_delete)

# Fix 6: update_entry - fix the f-string issue
content = content.replace('update_fields.append(f"{field} = " + get_placeholder())', 'update_fields.append(f"{field} = {get_placeholder()}")')

# Fix 7: export_data query building - these should already be fixed but let's check
# The export_data uses: query += " AND vehicle ILIKE " + get_placeholder()
# This should work correctly

# Fix 8: get_stats saved query
old_stats = 'cursor.execute("SELECT COUNT(*) FROM entries WHERE saved = " + get_placeholder(), (True if DB_TYPE == "postgres" else 1,))'
# This should work

# Write back with newline='' to preserve CRLF
with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Final fix applied successfully")
