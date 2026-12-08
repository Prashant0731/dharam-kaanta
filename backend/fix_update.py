with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Fix update_entry function - replace f-string placeholders with string concatenation
old = '''    update_fields = []
    params = []
    for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "tare_photo", "saved"]:
        if field in data:
            update_fields.append(f"{field} = {get_placeholder()}")
            val = data[field]
            if field == "saved":
                val = val if DB_TYPE == "postgres" else (1 if val else 0)
            params.append(val)

    update_fields.append("net = " + get_placeholder())
    params.append(net)
    update_fields.append("money = " + get_placeholder())
    params.append(money)
    update_fields.append("updated_at = " + get_placeholder())
    params.append(datetime.now().isoformat())
    params.append(entry_id)

    cursor.execute(f"UPDATE entries SET {', '.join(update_fields)} WHERE id = ' + get_placeholder() + '", params)'''

new = '''    ph = get_placeholder()
    update_fields = []
    params = []
    for field in ["tyre_type", "vehicle", "tare", "gross", "vehicle_photo", "gross_photo", "tare_photo", "saved"]:
        if field in data:
            update_fields.append(field + " = " + ph)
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

    cursor.execute("UPDATE entries SET " + ", ".join(update_fields) + " WHERE id = " + ph, params)'''

content = content.replace(old, new)

with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Fixed update_entry")
