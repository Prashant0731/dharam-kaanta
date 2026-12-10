# Read the file
with open('backend/flask_app.py', 'r') as f:
    content = f.read()

# 1. Add user_to_dict function after row_to_dict
old_row_to_dict_end = '''    # Ensure consistent field names
    return {
        \"id\": d.get(\"id\"),
        \"sno\": d.get(\"sno\"),
        \"tyreType\": d.get(\"tyre_type\") or d.get(\"tyreType\") or \"Radial\",
        \"vehicle\": d.get(\"vehicle\"),
        \"tare\": d.get(\"tare\"),
        \"gross\": d.get(\"gross\"),
        \"net\": d.get(\"net\"),
        \"money\": d.get(\"money\"),
        \"vehiclePhoto\": d.get(\"vehicle_photo\") or d.get(\"vehiclePhoto\"),
        \"grossPhoto\": d.get(\"gross_photo\") or d.get(\"grossPhoto\"),
        \"saved\": d.get(\"saved\"),
        \"createdAt\": d.get(\"createdAt\") or d.get(\"created_at\"),
        \"updatedAt\": d.get(\"updatedAt\") or d.get(\"updated_at\"),
    }

# ... rest of the file remains the same'''

new_row_to_dict_end = '''    # Ensure consistent field names
    return {
        \"id\": d.get(\"id\"),
        \"sno\": d.get(\"sno\"),
        \"tyreType\": d.get(\"tyre_type\") or d.get(\"tyreType\") or \"Radial\",
        \"vehicle\": d.get(\"vehicle\"),
        \"tare\": d.get(\"tare\"),
        \"gross\": d.get(\"gross\"),
        \"net\": d.get(\"net\"),
        \"money\": d.get(\"money\"),
        \"vehiclePhoto\": d.get(\"vehicle_photo\") or d.get(\"vehiclePhoto\"),
        \"grossPhoto\": d.get(\"gross_photo\") or d.get(\"grossPhoto\"),
        \"saved\": d.get(\"saved\"),
        \"createdAt\": d.get(\"createdAt\") or d.get(\"created_at\"),
        \"updatedAt\": d.get(\"updatedAt\") or d.get(\"updated_at\"),
    }


def user_to_dict(row):
    \"\"\"Convert user row to dict\"\"\"
    if DB_TYPE == \"postgres\":
        # RealDictCursor already returns dict-like object
        d = dict(row)
    else:
        d = {
            \"id\": row[\"id\"],
            \"name\": row[\"name\"],
            \"role\": row[\"role\"],
            \"pin\": row[\"pin\"],
            \"created_at\": row[\"created_at\"],
            \"updated_at\": row[\"updated_at\"],
        }
    return {
        \"id\": d.get(\"id\"),
        \"name\": d.get(\"name\"),
        \"role\": d.get(\"role\"),
        \"pin\": d.get(\"pin\"),
        \"createdAt\": d.get(\"created_at\"),
        \"updatedAt\": d.get(\"updated_at\"),
    }

# ... rest of the file remains the same'''

if old_row_to_dict_end in content:
    content = content.replace(old_row_to_dict_end, new_row_to_dict_end)
    print('Added user_to_dict function')
else:
    print('Could not find row_to_dict end block')

# 2. Add user API endpoints after stats endpoint, before export endpoints
old_stats_end = '''    return jsonify({
        \"totalEntries\": total, \"savedEntries\": saved, \"todayEntries\": today,
        \"totalWeight\": total_weight, \"totalRevenue\": total_revenue
    })

# Export endpoints'''

new_stats_end = '''    return jsonify({
        \"totalEntries\": total, \"savedEntries\": saved, \"todayEntries\": today,
        \"totalWeight\": total_weight, \"totalRevenue\": total_revenue
    })


# User Management endpoints
@app.route(\"/api/v1/users\", methods=[\"GET\"])
def get_users():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(\"SELECT * FROM users ORDER BY created_at DESC\")
    rows = cursor.fetchall()
    conn.close()
    return jsonify([user_to_dict(r) for r in rows])


@app.route(\"/api/v1/users/<user_id>\", methods=[\"GET\"])
def get_user(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(\"SELECT * FROM users WHERE id = \" + get_placeholder(), (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return jsonify({\"error\": \"User not found\"}), 404
    return jsonify(user_to_dict(row))


@app.route(\"/api/v1/users\", methods=[\"POST\"])
def create_user():
    data = request.get_json()
    user_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    
    conn = get_db()
    cursor = conn.cursor()
    
    ph = get_placeholder()
    query = (
        \"INSERT INTO users (id, name, role, pin, created_at, updated_at) \" +
        \"VALUES (\" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \", \" + ph + \")\"
    )
    cursor.execute(query, (user_id, data[\"name\"], data.get(\"role\", \"operator\"), data.get(\"pin\"), now, now))
    conn.commit()
    
    cursor.execute(\"SELECT * FROM users WHERE id = \" + get_placeholder(), (user_id,))
    row = cursor.fetchone()
    conn.close()
    return jsonify(user_to_dict(row)), 201


@app.route(\"/api/v1/users/<user_id>\", methods=[\"PUT\"])
def update_user(user_id):
    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(\"SELECT * FROM users WHERE id = \" + get_placeholder(), (user_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        return jsonify({\"error\": \"User not found\"}), 404
    
    ph = get_placeholder()
    update_fields = []
    params = []
    for field in [\"name\", \"role\", \"pin\"]:
        if field in data:
            update_fields.append(field + \" = \" + ph)
            params.append(data[field])
    
    update_fields.append(\"updated_at = \" + ph)
    params.append(datetime.now().isoformat())
    params.append(user_id)
    
    cursor.execute(\"UPDATE users SET \" + \", \".join(update_fields) + \" WHERE id = \" + ph, params)
    conn.commit()
    
    cursor.execute(\"SELECT * FROM users WHERE id = \" + get_placeholder(), (user_id,))
    row = cursor.fetchone()
    conn.close()
    return jsonify(user_to_dict(row))


@app.route(\"/api/v1/users/<user_id>\", methods=[\"DELETE\"])
def delete_user(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(\"DELETE FROM users WHERE id = \" + get_placeholder(), (user_id,))
    conn.commit()
    conn.close()
    return jsonify({\"message\": \"User deleted\"})


# Export endpoints'''

if old_stats_end in content:
    content = content.replace(old_stats_end, new_stats_end)
    print('Added user API endpoints')
else:
    print('Could not find stats end block')

# Write the modified file
with open('backend/flask_app.py', 'w') as f:
    f.write(content)

print('Done!')
