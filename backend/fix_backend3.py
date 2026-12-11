with open('flask_app.py', 'r') as f:
    content = f.read()

# Add settings table after users initialization, before conn.commit()
old_section = '''            cursor.execute(\"\"\"
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            \"\"\", (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))

    conn.commit()
    conn.close()'''

new_section = '''            cursor.execute(\"\"\"
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            \"\"\", (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))

    # Create settings table
    if DB_TYPE == \"postgres\":
        cursor.execute(\"\"\"
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT,
                gst TEXT,
                operators TEXT DEFAULT '[\"Operator 1\", \"Operator 2\"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '[\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"]',
                parties TEXT DEFAULT '[\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"]',
                vehicles TEXT DEFAULT '[\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"]',
                pin TEXT DEFAULT '1234',
                seeded BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        \"\"\")
    else:
        cursor.execute(\"\"\"
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT,
                gst TEXT,
                operators TEXT DEFAULT '[\"Operator 1\", \"Operator 2\"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '[\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"]',
                parties TEXT DEFAULT '[\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"]',
                vehicles TEXT DEFAULT '[\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"]',
                pin TEXT DEFAULT '1234',
                seeded INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        \"\"\")

    # Initialize default settings if empty
    placeholder = get_placeholder()
    cursor.execute(f\"SELECT COUNT(*) as cnt FROM settings\")
    if cursor.fetchone()[\"cnt\"] == 0:
        import json
        now = datetime.now().isoformat()
        default_operators = json.dumps([\"Operator 1\", \"Operator 2\"])
        default_materials = json.dumps([\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"])
        default_parties = json.dumps([\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"])
        default_vehicles = json.dumps([\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"])
        if DB_TYPE == \"postgres\":
            cursor.execute(f\"\"\"
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
            \"\"\", (1, \"Dharam Kaanta\", \"Weighbridge Management System\", \"\", \"\", default_operators, \"Operator 1\", default_materials, default_parties, default_vehicles, \"1234\", True, now, now))
        else:
            cursor.execute(\"\"\"
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            \"\"\", (1, \"Dharam Kaanta\", \"Weighbridge Management System\", \"\", \"\", default_operators, \"Operator 1\", default_materials, default_parties, default_vehicles, \"1234\", 1, now, now))

    conn.commit()
    conn.close()'''

content = content.replace(old_section, new_section)
print('Settings table added')

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Done!')
