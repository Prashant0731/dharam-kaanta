with open("C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py", "r") as f:
    content = f.read()

# 1. Add get_next_sno function after user_to_dict
old_user_to_dict_end = "    }\n\n\n# ... rest of the file remains the same\n@app.route(\"/\")"

new_user_to_dict_end = "    }\n\n\ndef get_next_sno():\n    \"\"\"Get the next serial number (sno) for entries\"\"\"\n    conn = get_db()\n    cursor = conn.cursor()\n    try:\n        cursor.execute(\"SELECT COALESCE(MAX(sno), 0) as max_sno FROM entries\")\n        result = cursor.fetchone()\n        if DB_TYPE == \"postgres\":\n            max_sno = result[\"max_sno\"] if result else 0\n        else:\n            max_sno = result[\"max_sno\"] if result else 0\n        return max_sno + 1\n    finally:\n        conn.close()\n\n\n# ... rest of the file remains the same\n@app.route(\"/\")"

content = content.replace(old_user_to_dict_end, new_user_to_dict_end)

# 2. Fix create_entry to auto-generate sno
old_create_entry = "def create_entry():\n    data = request.get_json()\n    net, money = calc_net_money(data.get(\"tare\"), data.get(\"gross\"))\n    entry_id = str(uuid.uuid4())\n    now = datetime.now().isoformat()\n    \n    conn = get_db()"

new_create_entry = "def create_entry():\n    data = request.get_json()\n    net, money = calc_net_money(data.get(\"tare\"), data.get(\"gross\"))\n    entry_id = str(uuid.uuid4())\n    now = datetime.now().isoformat()\n    \n    # Auto-generate sno if not provided\n    sno = data.get(\"sno\") or get_next_sno()\n    \n    conn = get_db()"

content = content.replace(old_create_entry, new_create_entry)

# 3. Fix bulk_create to auto-generate sno
old_bulk_create = "def bulk_create():\n    entries = request.get_json()\n    created_ids = []\n    now = datetime.now().isoformat()\n    \n    conn = get_db()\n    cursor = conn.cursor()\n    for entry in entries:\n        net, money = calc_net_money(entry.get(\"tare\"), entry.get(\"gross\"))\n        entry_id = str(uuid.uuid4())\n        ph = get_placeholder()\n        query = (\n            \"INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at) \"\n            \"VALUES (\" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \")\"\n        )\n        cursor.execute(query, (entry_id, entry[\"sno\"], entry.get(\"tyre_type\", \"Radial\"), entry.get(\"vehicle\"), entry.get(\"tare\"), entry.get(\"gross\"),"

new_bulk_create = "def bulk_create():\n    entries = request.get_json()\n    created_ids = []\n    now = datetime.now().isoformat()\n    \n    # Get starting sno for bulk create\n    next_sno = get_next_sno()\n    \n    conn = get_db()\n    cursor = conn.cursor()\n    for entry in entries:\n        net, money = calc_net_money(entry.get(\"tare\"), entry.get(\"gross\"))\n        entry_id = str(uuid.uuid4())\n        ph = get_placeholder()\n        query = (\n            \"INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at) \"\n            \"VALUES (\" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \")\"\n        )\n        # Use provided sno or auto-generate\n        entry_sno = entry.get(\"sno\") or next_sno\n        next_sno += 1\n        cursor.execute(query, (entry_id, entry_sno, entry.get(\"tyre_type\", \"Radial\"), entry.get(\"vehicle\"), entry.get(\"tare\"), entry.get(\"gross\"),"

content = content.replace(old_bulk_create, new_bulk_create)

with open("C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py", "w") as f:
    f.write(content)

print("File updated successfully")
