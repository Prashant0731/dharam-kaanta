# Read the file with newline='' to preserve CRLF
with open("flask_app.py", "r", newline="") as f:
    lines = f.readlines()

# Fix create_entry (lines 234-238, 0-indexed: 233-237)
# Replace lines 233-237 (the cursor.execute block)
new_create_entry_lines = [
    "    ph = get_placeholder()\n",
    "    query = (\n",
    '        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "\n',
    '        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"\n',
    "    )\n",
    "    cursor.execute(query, (entry_id, data[\"sno\"], data.get(\"tyre_type\", \"Radial\"), data.get(\"vehicle\"), data.get(\"tare\"), data.get(\"gross\"),\n",
    "          net, money, data.get(\"vehiclePhoto\"), data.get(\"grossPhoto\"), data.get(\"tarePhoto\"), False, now, now))\n"
]

# Replace lines 233-238 (0-indexed) - the cursor.execute(""" ... """, ...) block
# Original: lines 233-238 (indices 233-238)
# We'll replace lines 233-238 with the new lines
lines[233:239] = new_create_entry_lines

# Fix bulk_create (now shifted due to line changes above)
# Need to find the new line numbers
# Let's find the bulk_create INSERT
for i, line in enumerate(lines):
    if 'for entry in entries:' in line and i > 250:
        bulk_start = i
        break

# Find the cursor.execute(""" in bulk_create
for i in range(bulk_start, len(lines)):
    if 'cursor.execute("""' in lines[i]:
        bulk_execute_start = i
        break

# Find the closing """), (entry_id,
for i in range(bulk_execute_start, len(lines)):
    if '""", (entry_id,' in lines[i]:
        bulk_execute_end = i
        break

# Now replace lines bulk_execute_start to bulk_execute_end
new_bulk_lines = [
    "        ph = get_placeholder()\n",
    "        query = (\n",
    '            "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "\n',
    '            "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"\n',
    "        )\n",
    "        cursor.execute(query, (entry_id, entry[\"sno\"], entry.get(\"tyre_type\", \"Radial\"), entry.get(\"vehicle\"), entry.get(\"tare\"), entry.get(\"gross\"),\n",
    "              net, money, entry.get(\"vehiclePhoto\"), entry.get(\"grossPhoto\"), entry.get(\"tarePhoto\"), False, now, now))\n"
]

lines[bulk_execute_start:bulk_execute_end+1] = new_bulk_lines

# Write back with newline='' to preserve CRLF
with open("flask_app.py", "w", newline="") as f:
    f.writelines(lines)

print("Targeted fix applied successfully")
