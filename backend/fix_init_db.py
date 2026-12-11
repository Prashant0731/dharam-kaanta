import re
content = open('flask_app.py').read()

# Find and replace PostgreSQL CREATE TABLE settings
old_pg = '''            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT DEFAULT '',
                gst TEXT DEFAULT '',
                operators TEXT DEFAULT '[\"Operator 1\", \"Operator 2\"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '[\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"]',
                parties TEXT DEFAULT '[\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"]',
                vehicles TEXT DEFAULT '[\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"]',
                pin TEXT DEFAULT '1234',
                seeded BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )'''

new_pg = '''            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT DEFAULT '',
                gst TEXT DEFAULT '',
                operators TEXT DEFAULT '[\"Operator 1\", \"Operator 2\"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '[\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"]',
                parties TEXT DEFAULT '[\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"]',
                vehicles TEXT DEFAULT '[\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"]',
                pin TEXT DEFAULT '1234',
                seeded BOOLEAN DEFAULT FALSE,
                timezone TEXT DEFAULT 'Asia/Kolkata',
                time_format TEXT DEFAULT '12h',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )'''

content = content.replace(old_pg, new_pg)
print('PostgreSQL CREATE TABLE updated')

# Find and replace SQLite CREATE TABLE settings
old_sqlite = '''            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT DEFAULT '',
                gst TEXT DEFAULT '',
                operators TEXT DEFAULT '[\"Operator 1\", \"Operator 2\"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '[\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"]',
                parties TEXT DEFAULT '[\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"]',
                vehicles TEXT DEFAULT '[\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"]',
                pin TEXT DEFAULT '1234',
                seeded INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )'''

new_sqlite = '''            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                title TEXT DEFAULT 'Dharam Kaanta',
                subtitle TEXT DEFAULT 'Weighbridge Management System',
                address TEXT DEFAULT '',
                gst TEXT DEFAULT '',
                operators TEXT DEFAULT '[\"Operator 1\", \"Operator 2\"]',
                active_operator TEXT DEFAULT 'Operator 1',
                materials TEXT DEFAULT '[\"Sand\", \"Gravel (20mm)\", \"Stone Dust\", \"Cement (OPC 53)\", \"M-Sand\"]',
                parties TEXT DEFAULT '[\"Shree Ram Traders\", \"Mahadev Construction\", \"Jai Bhole Cement\", \"Sai Stone Crusher\", \"Om Sai Traders\"]',
                vehicles TEXT DEFAULT '[\"MH-12-AB-1234\", \"MH-12-CD-5678\", \"MH-14-EF-9012\", \"MH-12-GH-3456\", \"MH-12-IJ-7890\"]',
                pin TEXT DEFAULT '1234',
                seeded INTEGER DEFAULT 0,
                timezone TEXT DEFAULT 'Asia/Kolkata',
                time_format TEXT DEFAULT '12h',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )'''

content = content.replace(old_sqlite, new_sqlite)
print('SQLite CREATE TABLE updated')

# Also update the INSERT statement for default settings to include timezone and time_format
old_insert_pg = '''            cursor.execute(\"\"\"
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', %s, 'Operator 1', %s, %s, %s, '1234', FALSE, %s, %s)
            \"\"\", (operators_json, materials_json, parties_json, vehicles_json, now, now))'''

new_insert_pg = '''            cursor.execute(\"\"\"
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, timezone, time_format, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', %s, 'Operator 1', %s, %s, %s, '1234', FALSE, 'Asia/Kolkata', '12h', %s, %s)
            \"\"\", (operators_json, materials_json, parties_json, vehicles_json, now, now))'''

content = content.replace(old_insert_pg, new_insert_pg)
print('PostgreSQL INSERT updated')

old_insert_sqlite = '''            cursor.execute(\"\"\"
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', ?, 'Operator 1', ?, ?, ?, '1234', 0, ?, ?)
            \"\"\", (operators_json, materials_json, parties_json, vehicles_json, now, now))'''

new_insert_sqlite = '''            cursor.execute(\"\"\"
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, timezone, time_format, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', ?, 'Operator 1', ?, ?, ?, '1234', 0, 'Asia/Kolkata', '12h', ?, ?)
            \"\"\", (operators_json, materials_json, parties_json, vehicles_json, now, now))'''

content = content.replace(old_insert_sqlite, new_insert_sqlite)
print('SQLite INSERT updated')

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Done')
