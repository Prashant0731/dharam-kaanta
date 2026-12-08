with open("flask_app.py", "r", newline="") as f:
    content = f.read()

# Fix the get_stats broken pattern
old = 'cursor.execute("SELECT COUNT(*) FROM entries WHERE saved = \' + get_placeholder() + \'", (True if DB_TYPE == "postgres" else 1,)).fetchone()[0]'
new = 'cursor.execute("SELECT COUNT(*) FROM entries WHERE saved = " + get_placeholder(), (True if DB_TYPE == "postgres" else 1,)).fetchone()[0]'
content = content.replace(old, new)

with open("flask_app.py", "w", newline="") as f:
    f.write(content)

print("Fixed get_stats")
