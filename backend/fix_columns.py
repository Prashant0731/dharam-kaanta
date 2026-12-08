with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Fix create_entry - add tare_photo to column list and add placeholder
old = '''    ph = get_placeholder()
    query = (
        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )'''

new = '''    ph = get_placeholder()
    query = (
        "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at) "
        "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
    )'''

content = content.replace(old, new)

# Also fix bulk_create
old_bulk = '''        ph = get_placeholder()
        query = (
            "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, saved, created_at, updated_at) "
            "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
        )'''

new_bulk = '''        ph = get_placeholder()
        query = (
            "INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at) "
            "VALUES (" + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ", " + ph + ")"
        )'''

content = content.replace(old_bulk, new_bulk)

with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Fixed column lists")
