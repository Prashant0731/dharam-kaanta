import re

# Read the current flask_app.py
with open("flask_app.py", "r") as f:
    content = f.read()

# 1. Add settings table creation in init_db() - after users table creation
settings_table_sql = """
    # Create settings table (for both PostgreSQL and SQLite)
    if DB_TYPE == "postgres":
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT DEFAULT '',
                gst TEXT DEFAULT '',
                operators TEXT DEFAULT '["Operator 1", "Operator 2"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '["Sand", "Gravel (20mm)", "Stone Dust", "Cement (OPC 53)", "M-Sand"]',
                parties TEXT DEFAULT '["Shree Ram Traders", "Mahadev Construction", "Jai Bhole Cement", "Sai Stone Crusher", "Om Sai Traders"]',
                vehicles TEXT DEFAULT '["MH-12-AB-1234", "MH-12-CD-5678", "MH-14-EF-9012", "MH-12-GH-3456", "MH-12-IJ-7890"]',
                pin TEXT DEFAULT '1234',
                seeded BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
    else:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT DEFAULT '',
                gst TEXT DEFAULT '',
                operators TEXT DEFAULT '["Operator 1", "Operator 2"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '["Sand", "Gravel (20mm)", "Stone Dust", "Cement (OPC 53)", "M-Sand"]',
                parties TEXT DEFAULT '["Shree Ram Traders", "Mahadev Construction", "Jai Bhole Cement", "Sai Stone Crusher", "Om Sai Traders"]',
                vehicles TEXT DEFAULT '["MH-12-AB-1234", "MH-12-CD-5678", "MH-14-EF-9012", "MH-12-GH-3456", "MH-12-IJ-7890"]',
                pin TEXT DEFAULT '1234',
                seeded INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

    # Insert default settings if table is empty
    cursor.execute("SELECT COUNT(*) as cnt FROM settings")
    if cursor.fetchone()["cnt"] == 0:
        import json
        now = datetime.now().isoformat()
        operators_json = json.dumps(["Operator 1", "Operator 2"])
        materials_json = json.dumps(["Sand", "Gravel (20mm)", "Stone Dust", "Cement (OPC 53)", "M-Sand"])
        parties_json = json.dumps(["Shree Ram Traders", "Mahadev Construction", "Jai Bhole Cement", "Sai Stone Crusher", "Om Sai Traders"])
        vehicles_json = json.dumps(["MH-12-AB-1234", "MH-12-CD-5678", "MH-14-EF-9012", "MH-12-GH-3456", "MH-12-IJ-7890"])
        if DB_TYPE == "postgres":
            cursor.execute(f"""
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', %s, 'Operator 1', %s, %s, %s, '1234', FALSE, %s, %s)
            """, (operators_json, materials_json, parties_json, vehicles_json, now, now))
        else:
            cursor.execute("""
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', ?, 'Operator 1', ?, ?, ?, '1234', 0, ?, ?)
            """, (operators_json, materials_json, parties_json, vehicles_json, now, now))

"""

# Find the location after users table creation (after conn.commit() for users)
# Replace the first occurrence of conn.commit() followed by conn.close() in init_db
new_content = content.replace(
    """    conn.commit()
    conn.close()

def calc_net_money""",
    settings_table_sql + """    conn.commit()
    conn.close()

def calc_net_money"""
)

# 2. Add settings_to_dict function
settings_to_dict = """
def settings_to_dict(row):
    \"\"\"Convert settings row to dict\"\"\"
    import json
    if DB_TYPE == "postgres":
        d = dict(row)
    else:
        d = {
            "id": row["id"],
            "title": row["title"],
            "subtitle": row["subtitle"],
            "address": row["address"],
            "gst": row["gst"],
            "operators": row["operators"],
            "active_operator": row["active_operator"],
            "materials": row["materials"],
            "parties": row["parties"],
            "vehicles": row["vehicles"],
            "pin": row["pin"],
            "seeded": row["seeded"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }
    return {
        "id": d.get("id"),
        "title": d.get("title"),
        "subtitle": d.get("subtitle"),
        "address": d.get("address"),
        "gst": d.get("gst"),
        "operators": json.loads(d.get("operators") or "[]"),
        "activeOperator": d.get("active_operator"),
        "materials": json.loads(d.get("materials") or "[]"),
        "parties": json.loads(d.get("parties") or "[]"),
        "vehicles": json.loads(d.get("vehicles") or "[]"),
        "pin": d.get("pin"),
        "seeded": d.get("seeded"),
        "createdAt": d.get("created_at"),
        "updatedAt": d.get("updated_at"),
    }


"""

# Add settings_to_dict after user_to_dict
new_content = new_content.replace(
    """    return {
        "id": d.get("id"),
        "name": d.get("name"),
        "role": d.get("role"),
        "pin": d.get("pin"),
        "createdAt": d.get("created_at"),
        "updatedAt": d.get("updated_at"),
    }


def get_next_sno():""",
    """    return {
        "id": d.get("id"),
        "name": d.get("name"),
        "role": d.get("role"),
        "pin": d.get("pin"),
        "createdAt": d.get("created_at"),
        "updatedAt": d.get("updated_at"),
    }


""" + settings_to_dict + """def get_next_sno():"""
)

# 3. Add Settings API endpoints before the export endpoints
settings_api = """
# Settings endpoints
@app.route("/api/v1/settings", methods=["GET"])
def get_settings():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM settings WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Settings not found"}), 404
    return jsonify(settings_to_dict(row))


@app.route("/api/v1/settings", methods=["PUT"])
def update_settings():
    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    
    import json
    now = datetime.now().isoformat()
    
    ph = get_placeholder()
    update_fields = []
    params = []
    
    field_mapping = {
        "title": "title",
        "subtitle": "subtitle",
        "address": "address",
        "gst": "gst",
        "operators": "operators",
        "activeOperator": "active_operator",
        "materials": "materials",
        "parties": "parties",
        "vehicles": "vehicles",
        "pin": "pin",
    }
    
    for field, column in field_mapping.items():
        if field in data:
            update_fields.append(column + " = " + ph)
            val = data[field]
            if field in ["operators", "materials", "parties", "vehicles"]:
                val = json.dumps(val)
            params.append(val)
    
    update_fields.append("updated_at = " + ph)
    params.append(now)
    
    if update_fields:
        cursor.execute("UPDATE settings SET " + ", ".join(update_fields) + " WHERE id = 1", params)
        conn.commit()
    
    cursor.execute("SELECT * FROM settings WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    return jsonify(settings_to_dict(row))


"""

# Add settings API before export endpoints
new_content = new_content.replace(
    "# Export endpoints",
    settings_api + "# Export endpoints"
)

# Write the modified content
with open("flask_app.py", "w") as f:
    f.write(new_content)

print("Backend updated successfully!")
print("- Added settings table creation")
print("- Added settings_to_dict function")
print("- Added GET/PUT /api/v1/settings endpoints")
