with open("flask_app.py", "r", newline="") as f:
    lines = f.readlines()

# Replace lines 274-292 (0-indexed) - the update_fields building and cursor.execute
# Lines 275-293 in 1-indexed
new_lines = [
    '    ph = get_placeholder()\r\n',
    '    update_fields = []\r\n',
    '    params = []\r\n',
    '    for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "tare_photo", "saved"]:\r\n',
    '        if field in data:\r\n',
    '            update_fields.append(field + " = " + ph)\r\n',
    '            val = data[field]\r\n',
    '            if field == "saved":\r\n',
    '                val = val if DB_TYPE == "postgres" else (1 if val else 0)\r\n',
    '            params.append(val)\r\n',
    '\r\n',
    '    update_fields.append("net = " + ph)\r\n',
    '    params.append(net)\r\n',
    '    update_fields.append("money = " + ph)\r\n',
    '    params.append(money)\r\n',
    '    update_fields.append("updated_at = " + ph)\r\n',
    '    params.append(datetime.now().isoformat())\r\n',
    '    params.append(entry_id)\r\n',
    '\r\n',
    '    cursor.execute("UPDATE entries SET " + ", ".join(update_fields) + " WHERE id = " + ph, params)\r\n'
]

# Replace lines 274-292 (0-indexed)
lines[274:293] = new_lines

with open("flask_app.py", "w", newline="") as f:
    f.writelines(lines)

print("Fixed update_entry")
