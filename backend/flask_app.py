from flask import Flask, request, jsonify, send_file, Response
from flask_cors import CORS
import os
import uuid
import json
import base64
import sqlite3
from datetime import datetime, date
from io import BytesIO

# Import config
from config import config

# PostgreSQL support
try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
    USE_POSTGRES = True
except ImportError:
    USE_POSTGRES = False

# Google Sheets Sync
try:
    from sheets_sync import get_sheets_sync, init_sheets_sync
    SHEETS_SYNC_AVAILABLE = True
except ImportError:
    SHEETS_SYNC_AVAILABLE = False
    get_sheets_sync = None
    init_sheets_sync = None

import uuid
import json
from datetime import datetime, date
from io import BytesIO

app = Flask(__name__)
CORS(app, origins=["https://prashant0731.github.io", "https://prashant0731.github.io/dharam-kaanta"])

# Database configuration - Use Supabase PostgreSQL if available, fallback to SQLite
DATABASE_URL = os.getenv("DATABASE_URL")

if DATABASE_URL and USE_POSTGRES:
    # Use Supabase PostgreSQL
    DB_TYPE = "postgres"
    DB_PATH = None
else:
    # Fallback to SQLite for local development
    DB_TYPE = "sqlite"
    DB_PATH = os.getenv("DB_PATH", "dharam_kaanta.db")

def get_db():
    """Get database connection - PostgreSQL or SQLite"""
    if DB_TYPE == "postgres":
        conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
        conn.autocommit = True
        return conn
    else:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn


def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"

def init_db():
    """Initialize database tables - works for both PostgreSQL and SQLite"""
    conn = get_db()
    cursor = conn.cursor()
    
    if DB_TYPE == "postgres":
        # PostgreSQL syntax
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS entries (
                id TEXT PRIMARY KEY,
                sno INTEGER NOT NULL,
                tyre_type TEXT DEFAULT 'Radial',
                vehicle TEXT,
                tare TEXT,
                gross TEXT,
                net REAL DEFAULT 0,
                money REAL DEFAULT 0,
                vehicle_photo TEXT,
                gross_photo TEXT,
                saved BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Migration: Add tyre_type column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS tyre_type TEXT DEFAULT 'Radial'")
        except Exception:
            pass  # Column already exists
        
        # Migration: Add tare_photo column if it doesn't exist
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
    else:
        # SQLite syntax
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS entries (
                id TEXT PRIMARY KEY,
                sno INTEGER NOT NULL,
                tyre_type TEXT DEFAULT 'Radial',
                vehicle TEXT,
                tare TEXT,
                gross TEXT,
                net REAL DEFAULT 0,
                money REAL DEFAULT 0,
                vehicle_photo TEXT,
                gross_photo TEXT,
                saved INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Migration: Add tyre_type column if it doesn't exist
        try:
            cursor.execute("ALTER TABLE entries ADD COLUMN tyre_type TEXT DEFAULT 'Radial'")
        except sqlite3.OperationalError:
            pass  # Column already exists
        
        # Migration: Add tare_photo column if it doesn't exist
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
    # Create users table (for both PostgreSQL and SQLite)
    if DB_TYPE == "postgres":
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'operator',
                pin TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
    else:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'operator',
                pin TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

    # Add default users if table is empty (for both PostgreSQL and SQLite)
    # Use a common query to check if users table is empty
    placeholder = get_placeholder()
    cursor.execute(f"SELECT COUNT(*) as cnt FROM users")
    if cursor.fetchone()["cnt"] == 0:
        import uuid
        from datetime import datetime
        now = datetime.now().isoformat()
        if DB_TYPE == "postgres":
            cursor.execute(f"""
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
            """, (str(uuid.uuid4()), config.DEFAULT_OPERATOR_NAME, config.DEFAULT_OPERATOR_ROLE, config.DEFAULT_OPERATOR_PIN, now, now))
            cursor.execute(f"""
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
            """, (str(uuid.uuid4()), config.DEFAULT_ADMIN_NAME, config.DEFAULT_ADMIN_ROLE, config.DEFAULT_ADMIN_PIN, now, now))
            cursor.execute(f"""
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
            """, (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))
        else:
            cursor.execute("""
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (str(uuid.uuid4()), config.DEFAULT_OPERATOR_NAME, config.DEFAULT_OPERATOR_ROLE, config.DEFAULT_OPERATOR_PIN, now, now))
            cursor.execute("""
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (str(uuid.uuid4()), config.DEFAULT_ADMIN_NAME, config.DEFAULT_ADMIN_ROLE, config.DEFAULT_ADMIN_PIN, now, now))
            cursor.execute("""
                INSERT INTO users (id, name, role, pin, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))

    conn.commit()
    conn.close()

    # Create settings table (for both PostgreSQL and SQLite)
    conn = get_db()
    cursor = conn.cursor()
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
                timezone TEXT DEFAULT 'Asia/Kolkata',
                time_format TEXT DEFAULT '12h',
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
                timezone TEXT DEFAULT 'Asia/Kolkata',
                time_format TEXT DEFAULT '12h',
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
            cursor.execute("""
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, timezone, time_format, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', %s, 'Operator 1', %s, %s, %s, '1234', FALSE, 'Asia/Kolkata', '12h', %s, %s)
            """, (operators_json, materials_json, parties_json, vehicles_json, now, now))
        else:
            cursor.execute("""
                INSERT INTO settings (id, title, subtitle, address, gst, operators, active_operator, materials, parties, vehicles, pin, seeded, timezone, time_format, created_at, updated_at)
                VALUES (1, 'Dharam Kaanta', 'Weighbridge Management System', '', '', ?, 'Operator 1', ?, ?, ?, '1234', 0, 'Asia/Kolkata', '12h', ?, ?)
            """, (operators_json, materials_json, parties_json, vehicles_json, now, now))

    conn.commit()
    conn.close()

def calc_net_money(tare, gross):
    t = float(tare) if tare else 0
    g = float(gross) if gross else 0
    # Net weight should not be negative - gross should be >= tare
    if g < t:
        g = t  # Cap gross at tare to prevent negative net
    net = g - t
    money = round(net / 5, 2) if net else 0
    return net, money

def row_to_dict(row):
    if DB_TYPE == "postgres":
        # RealDictCursor already returns dict-like object
        d = dict(row)
    else:
        d = {
            "id": row["id"],
            "sno": row["sno"],
            "tyre_type": row["tyre_type"] or "Radial",
            "vehicle": row["vehicle"],
            "tare": row["tare"],
            "gross": row["gross"],
            "net": row["net"],
            "money": row["money"],
            "vehicle_photo": row["vehicle_photo"],
            "gross_photo": row["gross_photo"],
            "saved": bool(row["saved"]),
            "createdAt": row["created_at"],
            "updatedAt": row["updated_at"],
        }
    # Ensure consistent field names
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
    }


def user_to_dict(row):
    """Convert user row to dict"""
    if DB_TYPE == "postgres":
        # RealDictCursor already returns dict-like object
        d = dict(row)
    else:
        d = {
            "id": row["id"],
            "name": row["name"],
            "role": row["role"],
            "pin": row["pin"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }
    return {
        "id": d.get("id"),
        "name": d.get("name"),
        "role": d.get("role"),
        "pin": d.get("pin"),
        "createdAt": d.get("created_at"),
        "updatedAt": d.get("updated_at"),
    }



def settings_to_dict(row):
    """Convert settings row to dict"""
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
        "timezone": d.get("timezone"),
        "timeFormat": d.get("time_format"),
        "createdAt": d.get("created_at"),
        "updatedAt": d.get("updated_at"),
    }


def get_next_sno():
    """Get the next serial number (sno) for entries"""
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT COALESCE(MAX(sno), 0) as max_sno FROM entries")
        result = cursor.fetchone()
        if DB_TYPE == "postgres":
            max_sno = result["max_sno"] if result else 0
        else:
            max_sno = result["max_sno"] if result else 0
        return max_sno + 1
    finally:
        conn.close()


# ... rest of the file remains the same
@app.route("/")
def root():
    return jsonify({"name": config.APP_NAME, "version": "1.0.0", "docs": "/docs"})

@app.route("/health")
def health():
    return jsonify({"status": "ok", "db_type": DB_TYPE})

# Login endpoint for role-based authentication
@app.route("/api/v1/login", methods=["POST"])
def login():
    data = request.get_json()
    name = data.get("name")
    pin = data.get("pin")
    
    if not name or not pin:
        return jsonify({"error": "Name and PIN are required"}), 400
    
    conn = get_db()
    cursor = conn.cursor()
    
    ph = get_placeholder()
    cursor.execute("SELECT * FROM users WHERE name = " + ph + " AND pin = " + ph, (name, pin))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        return jsonify({"error": "Invalid credentials"}), 401
    
    user = user_to_dict(row)
    return jsonify({
        "user": user,
        "message": "Login successful"
    }), 200

@app.route("/api/v1/entries", methods=["GET"])
def get_entries():
    skip = int(request.args.get("skip", 0))
    limit = int(request.args.get("limit", 100))
    search = request.args.get("search")
    date_from = request.args.get("date_from")
    date_to = request.args.get("date_to")
    
    conn = get_db()
    cursor = conn.cursor()
    
    query = "SELECT * FROM entries WHERE 1=1"
    params = []
    ph = get_placeholder()
    
    if search:
        query += f" AND vehicle ILIKE {ph}"
        params.append(f"%{search}%")
    if date_from:
        query += f" AND created_at >= {ph}"
        params.append(date_from)
    if date_to:
        query += f" AND created_at <= {ph}"
        params.append(date_to)
    
    query += f" ORDER BY created_at DESC LIMIT {ph} OFFSET {ph}"
    params.extend([limit, skip])
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    return jsonify([row_to_dict(r) for r in rows])

@app.route("/api/v1/entries/<entry_id>", methods=["GET"])
def get_entry(entry_id):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Entry not found"}), 404
    return jsonify(row_to_dict(row))

@app.route("/api/v1/entries", methods=["POST"])
def create_entry():
    data = request.get_json()
    net, money = calc_net_money(data.get("tare"), data.get("gross"))
    entry_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    
    # Auto-generate sno if not provided
    sno = data.get("sno") or get_next_sno()
    
    conn = get_db()
    cursor = conn.cursor()
    
    ph = get_placeholder()
    query = (
        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, party_name, entry_exit, remark, operator, invoice_no, saved, created_at, updated_at) "
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )
    cursor.execute(query, (entry_id, sno, data.get("tyre_type", config.DEFAULT_TYRE_TYPE), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"),
          data.get("partyName"), data.get("entryExit", "Entry"), data.get("remark"), data.get("operator"),
          data.get("invoiceNo"), False, now, now))
    conn.commit()
    
    cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))
    row = cursor.fetchone()
    conn.close()
    return jsonify(row_to_dict(row)), 201

@app.route("/api/v1/entries/<entry_id>", methods=["PUT"])
def update_entry(entry_id):
    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        return jsonify({"error": "Entry not found"}), 404
    
    net, money = calc_net_money(
        data.get("tare", existing["tare"]),
        data.get("gross", existing["gross"])
    )
    
    ph = get_placeholder()
    update_fields = []
    params = []
    # Map frontend camelCase field names to database snake_case column names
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
    }
    for field, column in field_to_column.items():
        if field in data:
            update_fields.append(column + " = " + ph)
            val = data[field]
            if field == "saved":
                val = val if DB_TYPE == "postgres" else (1 if val else 0)
            params.append(val)

    update_fields.append("net = " + ph)
    params.append(net)
    update_fields.append("money = " + ph)
    params.append(money)
    update_fields.append("updated_at = " + ph)
    params.append(datetime.now().isoformat())
    params.append(entry_id)

    cursor.execute("UPDATE entries SET " + ", ".join(update_fields) + " WHERE id = " + ph, params)
    conn.commit()
    
    cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))
    row = cursor.fetchone()
    conn.close()
    return jsonify(row_to_dict(row))

@app.route("/api/v1/entries/<entry_id>", methods=["DELETE"])
def delete_entry(entry_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM entries WHERE id = " + get_placeholder(), (entry_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Entry deleted"})

@app.route("/api/v1/entries/bulk", methods=["POST"])
def bulk_create():
    entries = request.get_json()
    created_ids = []
    now = datetime.now().isoformat()
    
    # Get starting sno for bulk create
    next_sno = get_next_sno()
    
    conn = get_db()
    cursor = conn.cursor()
    for entry in entries:
        net, money = calc_net_money(entry.get("tare"), entry.get("gross"))
        entry_id = str(uuid.uuid4())
        ph = get_placeholder()
        query = (
            "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at) "
            "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
        )
        # Use provided sno or auto-generate
        entry_sno = entry.get("sno") or next_sno
        next_sno += 1
        cursor.execute(query, (entry_id, entry_sno, entry.get("tyre_type", config.DEFAULT_TYRE_TYPE), entry.get("vehicle"), entry.get("tare"), entry.get("gross"),
              net, money, entry.get("vehiclePhoto"), entry.get("grossPhoto"), entry.get("tarePhoto"), False, now, now))
        created_ids.append(entry_id)
    conn.commit()
    
    placeholders = ",".join([get_placeholder() for _ in created_ids])
    cursor.execute(f"SELECT * FROM entries WHERE id IN ({placeholders})", created_ids)
    rows = cursor.fetchall()
    conn.close()
    return jsonify([row_to_dict(r) for r in rows])

@app.route("/api/v1/stats", methods=["GET"])
def get_stats():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as cnt FROM entries")
    total = cursor.fetchone()["cnt"]
    cursor.execute("SELECT COUNT(*) as cnt FROM entries WHERE saved = " + get_placeholder(), (True if DB_TYPE == "postgres" else 1,))
    saved = cursor.fetchone()["cnt"]
    
    # Use DATE() for cross-database compatibility
    if DB_TYPE == "postgres":
        cursor.execute("SELECT COUNT(*) as cnt FROM entries WHERE DATE(created_at) = CURRENT_DATE")
        today = cursor.fetchone()["cnt"]
    else:
        cursor.execute("SELECT COUNT(*) as cnt FROM entries WHERE DATE(created_at) = DATE('now')")
        today = cursor.fetchone()["cnt"]
    
    cursor.execute("SELECT COALESCE(SUM(net), 0) as total_net FROM entries")
    total_weight = cursor.fetchone()["total_net"]
    cursor.execute("SELECT COALESCE(SUM(money), 0) as total_money FROM entries")
    total_revenue = cursor.fetchone()["total_money"]
    conn.close()
    
    return jsonify({
        "totalEntries": total, "savedEntries": saved, "todayEntries": today,
        "totalWeight": total_weight, "totalRevenue": total_revenue
    })


# User Management endpoints
@app.route("/api/v1/users", methods=["GET"])
def get_users():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return jsonify([user_to_dict(r) for r in rows])


@app.route("/api/v1/users/<user_id>", methods=["GET"])
def get_user(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = " + get_placeholder(), (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user_to_dict(row))


@app.route("/api/v1/users", methods=["POST"])
def create_user():
    data = request.get_json()
    user_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    
    conn = get_db()
    cursor = conn.cursor()
    
    ph = get_placeholder()
    query = (
        "INSERT INTO users (id, name, role, pin, created_at, updated_at) " +
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )
    cursor.execute(query, (user_id, data["name"], data.get("role", "operator"), data.get("pin"), now, now))
    conn.commit()
    
    cursor.execute("SELECT * FROM users WHERE id = " + get_placeholder(), (user_id,))
    row = cursor.fetchone()
    conn.close()
    return jsonify(user_to_dict(row)), 201


@app.route("/api/v1/users/<user_id>", methods=["PUT"])
def update_user(user_id):
    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = " + get_placeholder(), (user_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        return jsonify({"error": "User not found"}), 404
    
    ph = get_placeholder()
    update_fields = []
    params = []
    for field in ["name", "role", "pin"]:
        if field in data:
            update_fields.append(field + " = " + ph)
            params.append(data[field])
    
    update_fields.append("updated_at = " + ph)
    params.append(datetime.now().isoformat())
    params.append(user_id)
    
    cursor.execute("UPDATE users SET " + ", ".join(update_fields) + " WHERE id = " + ph, params)
    conn.commit()
    
    cursor.execute("SELECT * FROM users WHERE id = " + get_placeholder(), (user_id,))
    row = cursor.fetchone()
    conn.close()
    return jsonify(user_to_dict(row))


@app.route("/api/v1/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id = " + get_placeholder(), (user_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "User deleted"})



# Test endpoint
@app.route('/api/v1/test', methods=['GET'])
def test_endpoint():
    return jsonify({'message': 'Test endpoint works'})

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
        "timezone": "timezone",
        "timeFormat": "time_format",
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


# Export endpoints
@app.route("/api/v1/export", methods=["GET"])
def export_data():
    format = request.args.get("format")
    date_from = request.args.get("date_from")
    date_to = request.args.get("date_to")
    vehicle_filter = request.args.get("vehicle_filter")
    
    conn = get_db()
    cursor = conn.cursor()
    query = "SELECT * FROM entries WHERE 1=1"
    params = []
    
    if vehicle_filter:
        query += " AND vehicle ILIKE " + get_placeholder()
        params.append(f"%{vehicle_filter}%")
    if date_from:
        query += " AND created_at >= " + get_placeholder()
        params.append(date_from)
    if date_to:
        query += " AND created_at <= " + get_placeholder()
        params.append(date_to)
    
    query += " ORDER BY created_at DESC"
    cursor.execute(query, params)
    entries = [row_to_dict(r) for r in cursor.fetchall()]
    conn.close()
    
    if not entries:
        return jsonify({"error": "No data to export"}), 404
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"dharam_kaanta_{timestamp}"
    
    if format == "excel":
        return export_excel(entries, filename)
    elif format == "pdf":
        return export_pdf(entries, filename)
    elif format == "word":
        return export_word(entries, filename)
    else:
        return jsonify({"error": "Invalid format"}), 400

def export_excel(entries, filename):
    from openpyxl import Workbook
    from openpyxl.styles import Font, Alignment, PatternFill
    from openpyxl.drawing.image import Image as XLImage
    from PIL import Image as PILImage
    
    wb = Workbook()
    ws = wb.active
    ws.title = "Entries"
    
    headers = ['S.No', 'Tyre Type', 'Vehicle No.', 'Tare (kg)', 'Gross (kg)', 'Net (kg)', 
               'Amount', 'Vehicle Photo', 'Gross Photo', 'Status', 'Created At']
    
    header_font = Font(bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="17202A", end_color="17202A", fill_type="solid")
    
    for col, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col, value=header)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center")
    
    ws.column_dimensions['H'].width = 18
    ws.column_dimensions['I'].width = 18
    
    for row_idx, entry in enumerate(entries, 2):
        ws.cell(row=row_idx, column=1, value=row_idx - 1)
        ws.cell(row=row_idx, column=2, value=entry.get("tyreType") or "")
        ws.cell(row=row_idx, column=3, value=entry["vehicle"] or "")
        ws.cell(row=row_idx, column=4, value=entry["tare"] or "")
        ws.cell(row=row_idx, column=5, value=entry["gross"] or "")
        ws.cell(row=row_idx, column=6, value=entry["net"] if entry["net"] else "")
        ws.cell(row=row_idx, column=7, value=round(entry["money"], 2) if entry["money"] else "")
        ws.cell(row=row_idx, column=10, value="Saved" if entry["saved"] else "Draft")
        ws.cell(row=row_idx, column=11, value=entry["createdAt"] or "")
        
        # Embed Vehicle Photo
        if entry.get("vehiclePhoto"):
            try:
                import base64
                img_data = base64.b64decode(entry["vehiclePhoto"])
                pil_img = PILImage.open(BytesIO(img_data))
                
                max_width = 100
                if pil_img.width > max_width:
                    ratio = max_width / pil_img.width
                    new_height = int(pil_img.height * ratio)
                    pil_img = pil_img.resize((max_width, new_height), PILImage.Resampling.LANCZOS)
                
                img_buffer = BytesIO()
                pil_img.save(img_buffer, format='PNG')
                img_buffer.seek(0)
                
                xl_img = XLImage(img_buffer)
                ws.add_image(xl_img, f'H{row_idx}')
                ws.row_dimensions[row_idx].height = 75
            except Exception as e:
                ws.cell(row=row_idx, column=8, value="Error loading image")
        
        if entry.get("grossPhoto"):
            try:
                import base64
                img_data = base64.b64decode(entry["grossPhoto"])
                pil_img = PILImage.open(BytesIO(img_data))
                
                max_width = 100
                if pil_img.width > max_width:
                    ratio = max_width / pil_img.width
                    new_height = int(pil_img.height * ratio)
                    pil_img = pil_img.resize((max_width, new_height), PILImage.Resampling.LANCZOS)
                
                img_buffer = BytesIO()
                pil_img.save(img_buffer, format='PNG')
                img_buffer.seek(0)
                
                xl_img = XLImage(img_buffer)
                ws.add_image(xl_img, f'I{row_idx}')
            except Exception as e:
                ws.cell(row=row_idx, column=9, value="Error loading image")
        
        ws.cell(row=row_idx, column=10, value="Saved" if entry["saved"] else "Draft")
        ws.cell(row=row_idx, column=11, value=entry["createdAt"] or "")
    
    widths = [8, 14, 18, 12, 12, 12, 12, 18, 18, 12, 22]
    for i, width in enumerate(widths, 1):
        ws.column_dimensions[ws.cell(row=1, column=i).column_letter].width = width
    
    for col in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill(start_color="17202A", end_color="17202A", fill_type="solid")
        cell.alignment = Alignment(horizontal="center")
    
    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    
    return send_file(buffer, mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                     as_attachment=True, download_name=f"{filename}.xlsx")

def export_pdf(entries, filename):
    from fpdf import FPDF
    app_name = config.EXPORT_APP_NAME
    subtitle = config.EXPORT_SUBTITLE
    
    class PDF(FPDF):
        def header(self):
            self.set_font('Helvetica', 'B', 16)
            self.cell(0, 10, app_name + ' - ' + subtitle, 0, 1, 'C')
            self.set_font('Helvetica', '', 8)
            self.cell(0, 5, f'Generated: {datetime.now().strftime("%d-%m-%Y %H:%M")}', 0, 1, 'C')
            self.cell(0, 5, f'Total Entries: {len(entries)}', 0, 1, 'C')
            self.ln(5)
    
    pdf = PDF('L', 'mm', 'A4')
    pdf.add_page()
    pdf.set_font('Helvetica', 'B', 7)
    
    headers = ['S.No', 'Tyre Type', 'Vehicle', 'Tare', 'Gross', 'Net', 'Amount', 'V-Photo', 'G-Photo', 'Status', 'Created']
    col_widths = [10, 22, 35, 18, 18, 18, 18, 16, 16, 16, 30]
    
    pdf.set_fill_color(23, 32, 42)
    pdf.set_text_color(255, 255, 255)
    for i, header in enumerate(headers):
        pdf.cell(col_widths[i], 7, header, 1, 0, 'C', True)
    pdf.ln()
    
    pdf.set_text_color(0, 0, 0)
    pdf.set_font('Helvetica', '', 7)
    fill = False
    for idx, entry in enumerate(entries):
        pdf.set_fill_color(243, 245, 247) if fill else pdf.set_fill_color(255, 255, 255)
        
        pdf.cell(col_widths[0], 6, str(idx + 1), 1, 0, 'C', True)
        pdf.cell(col_widths[1], 6, entry.get("tyreType") or "-", 1, 0, 'L', True)
        pdf.cell(col_widths[2], 6, entry["vehicle"] or "-", 1, 0, 'L', True)
        pdf.cell(col_widths[3], 6, entry["tare"] or "-", 1, 0, 'C', True)
        pdf.cell(col_widths[4], 6, entry["gross"] or "-", 1, 0, 'C', True)
        pdf.cell(col_widths[5], 6, str(entry["net"]) if entry["net"] else "-", 1, 0, 'C', True)
        pdf.cell(col_widths[6], 6, f"{entry['money']:.2f}" if entry["money"] else "-", 1, 0, 'C', True)
        pdf.cell(col_widths[7], 6, "Yes" if entry.get("vehiclePhoto") else "No", 1, 0, 'C', True)
        pdf.cell(col_widths[8], 6, "Yes" if entry.get("grossPhoto") else "No", 1, 0, 'C', True)
        pdf.cell(col_widths[9], 6, "Saved" if entry["saved"] else "Draft", 1, 0, 'C', True)
        created_at = entry.get("createdAt")
        if hasattr(created_at, "strftime"):
            created_at_str = created_at.strftime("%Y-%m-%d %H:%M:%S")
        elif created_at:
            created_at_str = str(created_at)
        else:
            created_at_str = "-"
        pdf.cell(col_widths[10], 6, created_at_str, 1, 0, 'C', True)
        pdf.ln()
        fill = not fill
    
    buffer = BytesIO()
    pdf.output(buffer)
    buffer.seek(0)
    
    return send_file(buffer, mimetype="application/pdf", as_attachment=True, download_name=f"{filename}.pdf")

def export_word(entries, filename):
    from docx import Document
    from docx.shared import Inches, Pt
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.enum.table import WD_TABLE_ALIGNMENT
    app_name = config.EXPORT_APP_NAME
    subtitle = config.EXPORT_SUBTITLE
    
    doc = Document()
    for section in doc.sections:
        section.orientation = 1
        section.page_width = Inches(11.69)
        section.page_height = Inches(8.27)
    
    title = doc.add_heading(app_name + ' - ' + subtitle, 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = sub.add_run(f'Generated: {datetime.now().strftime("%d-%m-%Y %H:%M")} | Total Entries: {len(entries)}')
    run.font.size = Pt(10)
    
    table = doc.add_table(rows=1, cols=11)
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    
    headers = ['S.No', 'Tyre Type', 'Vehicle No.', 'Tare (kg)', 'Gross (kg)', 'Net (kg)', 
               'Amount', 'Vehicle Photo', 'Gross Photo', 'Status', 'Created At']
    for i, header in enumerate(headers):
        table.rows[0].cells[i].text = header
        for p in table.rows[0].cells[i].paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for r in p.runs:
                r.bold = True
                r.font.size = Pt(8)
    
    for idx, entry in enumerate(entries):
        row = table.add_row().cells
        row[0].text = str(idx + 1)
        row[1].text = entry.get("tyreType") or "-"
        row[2].text = entry["vehicle"] or "-"
        row[3].text = entry["tare"] or "-"
        row[4].text = entry["gross"] or "-"
        row[5].text = str(entry["net"]) if entry["net"] else "-"
        row[6].text = f"{entry['money']:.2f}" if entry["money"] else "-"
        row[7].text = "Yes" if entry.get("vehiclePhoto") else "No"
        row[8].text = "Yes" if entry.get("grossPhoto") else "No"
        row[9].text = "Saved" if entry["saved"] else "Draft"
        created_at_val = entry.get("createdAt")
        if hasattr(created_at_val, "strftime"):
            row[10].text = created_at_val.strftime("%Y-%m-%d %H:%M:%S")
        elif created_at_val:
            row[10].text = str(created_at_val)
        else:
            row[10].text = "-"
        for cell in row:
            for p in cell.paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                for r in p.runs:
                    r.font.size = Pt(8)
    
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    
    return send_file(buffer, mimetype="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                     as_attachment=True, download_name=f"{filename}.docx")

# Initialize Google Sheets Sync on startup
if SHEETS_SYNC_AVAILABLE:
    init_sheets_sync()

# Google Sheets Sync Endpoints
@app.route("/api/v1/sheets/sync", methods=["POST"])
def sync_to_sheets():
    """Sync all entries to Google Sheets"""
    if not SHEETS_SYNC_AVAILABLE:
        return jsonify({"success": False, "error": "Google Sheets sync not available"}), 503
    
    sheets_sync = get_sheets_sync()
    if not sheets_sync or not sheets_sync.is_enabled():
        return jsonify({"success": False, "error": "Google Sheets sync not configured. Set GOOGLE_SHEETS_CREDENTIALS and GOOGLE_SHEETS_SPREADSHEET_ID environment variables."}), 503
    
    # Get all entries from database
    conn = get_db()
    cursor = conn.cursor()
    
    if DB_TYPE == "postgres":
        cursor.execute("SELECT * FROM entries ORDER BY created_at DESC")
    else:
        cursor.execute("SELECT * FROM entries ORDER BY created_at DESC")
    
    rows = cursor.fetchall()
    conn.close()
    
    # Convert to list of dicts
    entries = [row_to_dict(r) for r in rows]
    
    # Sync to sheets
    result = sheets_sync.sync_all(entries)
    
    if result.get('success'):
        return jsonify(result), 200
    else:
        return jsonify(result), 500


@app.route("/api/v1/sheets/status", methods=["GET"])
def sheets_status():
    """Get Google Sheets sync status"""
    if not SHEETS_SYNC_AVAILABLE:
        return jsonify({"enabled": False, "error": "Google Sheets sync not available"})
    
    sheets_sync = get_sheets_sync()
    if not sheets_sync:
        return jsonify({"enabled": False, "error": "Not initialized"})
    
    return jsonify({
        "enabled": sheets_sync.is_enabled(),
        "spreadsheet_id": sheets_sync.spreadsheet_id,
        "sheet_name": sheets_sync.sheet_name
    })


@app.route("/api/v1/sheets/test", methods=["POST"])
def test_sheets_connection():
    """Test Google Sheets connection"""
    if not SHEETS_SYNC_AVAILABLE:
        return jsonify({"success": False, "error": "Google Sheets sync not available"}), 503
    
    sheets_sync = get_sheets_sync()
    if not sheets_sync or not sheets_sync.is_enabled():
        return jsonify({"success": False, "error": "Google Sheets sync not configured"}), 503
    
    # Try to ensure sheet exists
    try:
        success = sheets_sync._ensure_sheet_exists()
        if success:
            return jsonify({"success": True, "message": "Connection successful, sheet ready"})
        else:
            return jsonify({"success": False, "error": "Failed to create/access sheet"}), 500
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500



# Initialize database on module load (runs in production with gunicorn)
init_db()

if __name__ == "__main__":
    init_db()
    import os
    port = int(os.environ.get("PORT", 8000))
    print(f"Starting Dharam Kaanta API on http://localhost:{port} (DB: {DB_TYPE})")
    app.run(host="0.0.0.0", port=port, debug=True)








# Trigger backend deployment - tare_photo migration fix
