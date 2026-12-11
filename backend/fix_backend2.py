with open('flask_app.py', 'r') as f:
    content = f.read()

# 1. Add migrations for PostgreSQL section (after tare_photo migration, before 'else:')
old_pg = '''        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tare_photo TEXT")
        except Exception:
            pass  # Column already exists
    else:'''

new_pg = '''        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tare_photo TEXT")
        except Exception:
            pass  # Column already exists

        # Migration: Add party_name column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS party_name TEXT")
        except Exception:
            pass  # Column already exists

        # Migration: Add entry_exit column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS entry_exit TEXT DEFAULT 'Entry'")
        except Exception:
            pass  # Column already exists

        # Migration: Add remark column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS remark TEXT")
        except Exception:
            pass  # Column already exists

        # Migration: Add operator column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS operator TEXT")
        except Exception:
            pass  # Column already exists

        # Migration: Add invoice_no column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS invoice_no TEXT")
        except Exception:
            pass  # Column already exists
    else:'''

content = content.replace(old_pg, new_pg)
print('Step 1 (PostgreSQL migrations) done')

# 2. Add migrations for SQLite section (after tare_photo migration, before '# Create users table')
old_sqlite = '''        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN tare_photo TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists
    # Create users table'''

new_sqlite = '''        # Migration: Add tare_photo column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN tare_photo TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists

        # Migration: Add party_name column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN party_name TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists

        # Migration: Add entry_exit column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN entry_exit TEXT DEFAULT 'Entry'")
        except sqlite3.OperationalError:
            pass  # Column already exists

        # Migration: Add remark column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN remark TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists

        # Migration: Add operator column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN operator TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists

        # Migration: Add invoice_no column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN invoice_no TEXT")
        except sqlite3.OperationalError:
            pass  # Column already exists
    # Create users table'''

content = content.replace(old_sqlite, new_sqlite)
print('Step 2 (SQLite migrations) done')

# 3. Add settings table after users initialization
old_users_end = '''                cursor.execute("""
                    INSERT INTO users (id, name, role, pin, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))

    conn.commit()'''

new_users_end = '''                cursor.execute("""
                    INSERT INTO users (id, name, role, pin, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))

    # Create settings table
    if DB_TYPE == "postgres":
        cursor.execute("""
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
        """)
    else:
        cursor.execute("""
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
        """)

    # Initialize default settings if empty
    placeholder = get_placeholder()
    cursor.execute(f"SELECT COUNT(*) as cnt FROM settings")
    if cursor.fetchone()["cnt"] == 0:
        import json
        now = datetime.now().isoformat()
        default_operators = json.dumps(["Operator 1", "Operator 2"])
        default_materials = json.dumps(["Sand", "Gravel (20mm)", "Stone Dust", "Cement (OPC 53)", "M-Sand"])
        default_parties = json.dumps(["Shree Ram Traders", "Mahadev Construction", "Jai Bhole Cement", "Sai Stone Crusher", "Om Sai Traders"])
        default_vehicles = json.dumps(["MH-12-AB-1234", "MH-12-CD-5678", "MH-14-EF-9012", "MH-12-GH-3456", "MH-12-IJ-7890"])
        if DB_TYPE == "postgres":
            cursor.execute(f"""
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
            """, (1, "Dharam Kaanta", "Weighbridge Management System", "", "", default_operators, "Operator 1", default_materials, default_parties, default_vehicles, "1234", True, now, now))
        else:
            cursor.execute("""
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (1, "Dharam Kaanta", "Weighbridge Management System", "", "", default_operators, "Operator 1", default_materials, default_parties, default_vehicles, "1234", 1, now, now))

    conn.commit()'''

content = content.replace(old_users_end, new_users_end)
print('Step 3 (Settings table) done')

# 4. Update row_to_dict to include new fields
old_row_to_dict = '''    # Ensure consistent field names
    return {
        "id": d.get("id"),
        "sno": d.get("sno"),
        "tyreType": d.get("tyre_type") or d.get("tyreType") or config.DEFAULT_TYRE_TYPE,
        "vehicle": d.get("vehicle"),
        "tare": d.get("tare"),
        "gross": d.get("gross"),
        "net": d.get("net"),
        "money": d.get("money"),
        "vehiclePhoto": d.get("vehicle_photo") or d.get("vehiclePhoto"),
        "grossPhoto": d.get("gross_photo") or d.get("grossPhoto"),
        "tarePhoto": d.get("tare_photo") or d.get("tarePhoto"),
        "saved": d.get("saved"),
        "createdAt": d.get("createdAt") or d.get("created_at"),
        "updatedAt": d.get("updatedAt") or d.get("updated_at"),
    }'''

new_row_to_dict = '''    # Ensure consistent field names
    return {
        "id": d.get("id"),
        "sno": d.get("sno"),
        "tyreType": d.get("tyre_type") or d.get("tyreType") or config.DEFAULT_TYRE_TYPE,
        "vehicle": d.get("vehicle"),
        "tare": d.get("tare"),
        "gross": d.get("gross"),
        "net": d.get("net"),
        "money": d.get("money"),
        "vehiclePhoto": d.get("vehicle_photo") or d.get("vehiclePhoto"),
        "grossPhoto": d.get("gross_photo") or d.get("grossPhoto"),
        "tarePhoto": d.get("tare_photo") or d.get("tarePhoto"),
        "saved": d.get("saved"),
        "createdAt": d.get("createdAt") or d.get("created_at"),
        "updatedAt": d.get("updatedAt") or d.get("updated_at"),
        "partyName": d.get("party_name"),
        "entryExit": d.get("entry_exit") or "Entry",
        "remark": d.get("remark"),
        "operator": d.get("operator"),
        "invoiceNo": d.get("invoice_no"),
    }'''

content = content.replace(old_row_to_dict, new_row_to_dict)
print('Step 4 (row_to_dict) done')

# 5. Update create_entry to include new fields
old_create_entry = '''    query = (
        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at) "
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )
    cursor.execute(query, (entry_id, sno, data.get("tyre_type", config.DEFAULT_TYRE_TYPE), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))'''

new_create_entry = '''    query = (
        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, party_name, entry_exit, remark, operator, invoice_no, saved, created_at, updated_at) "
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )
    cursor.execute(query, (entry_id, sno, data.get("tyre_type", config.DEFAULT_TYRE_TYPE), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"),
          data.get("partyName"), data.get("entryExit", "Entry"), data.get("remark"), data.get("operator"),
          data.get("invoiceNo"), False, now, now))'''

content = content.replace(old_create_entry, new_create_entry)
print('Step 5 (create_entry) done')

# 6. Update update_entry field_to_column mapping
old_field_to_column = '''    # Map frontend camelCase field names to database snake_case column names
    field_to_column = {
        "tyre_type": "tyre_type",
        "vehicle": "vehicle",
        "tare": "tare",
        "gross": "gross",
        "vehiclePhoto": "vehicle_photo",
        "grossPhoto": "gross_photo",
        "tarePhoto": "tare_photo",
        "saved": "saved",
    }'''

new_field_to_column = '''    # Map frontend camelCase field names to database snake_case column names
    field_to_column = {
        "tyre_type": "tyre_type",
        "vehicle": "vehicle",
        "tare": "tare",
        "gross": "gross",
        "vehiclePhoto": "vehicle_photo",
        "grossPhoto": "gross_photo",
        "tarePhoto": "tare_photo",
        "partyName": "party_name",
        "entryExit": "entry_exit",
        "remark": "remark",
        "operator": "operator",
        "invoiceNo": "invoice_no",
        "saved": "saved",
    }'''

content = content.replace(old_field_to_column, new_field_to_column)
print('Step 6 (update_entry field_to_column) done')

# 7. Update bulk_create to include new fields
old_bulk_create = '''        entry_sno = entry.get("sno") or next_sno
        next_sno += 1
        cursor.execute(query, (entry_id, entry_sno, entry.get("tyre_type", 
              config.DEFAULT_TYRE_TYPE), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), 
              entry.get("tarePhoto"), False, now, now))'''

new_bulk_create = '''        entry_sno = entry.get("sno") or next_sno
        next_sno += 1
        cursor.execute(query, (entry_id, entry_sno, entry.get("tyre_type", 
              config.DEFAULT_TYRE_TYPE), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), 
              entry.get("tarePhoto"), entry.get("partyName"), entry.get("entryExit", "Entry"), 
              entry.get("remark"), entry.get("operator"), entry.get("invoiceNo"), 
              False, now, now))'''

content = content.replace(old_bulk_create, new_bulk_create)
print('Step 7 (bulk_create) done')

with open('flask_app.py', 'w') as f:
    f.write(content)

print('All changes applied successfully!')
