with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Add conn.commit() after cursor.execute in create_entry
old = '''    cursor.execute(query, (entry_id, data["sno"], data.get("tyre_type", "Radial"), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))

    cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))'''

new = '''    cursor.execute(query, (entry_id, data["sno"], data.get("tyre_type", "Radial"), data.get("vehicle"), data.get("tare"), data.get("gross"),
          net, money, data.get("vehiclePhoto"), data.get("grossPhoto"), data.get("tarePhoto"), False, now, now))
    conn.commit()

    cursor.execute("SELECT * FROM entries WHERE id = " + get_placeholder(), (entry_id,))'''

content = content.replace(old, new)

with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Added conn.commit() to create_entry")
