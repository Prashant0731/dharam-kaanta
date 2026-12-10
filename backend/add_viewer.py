import re
with open("C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py", "r", encoding="utf-8") as f:
    content = f.read()

# Find the admin user insert and add viewer user after it
old = "config.DEFAULT_ADMIN_PIN, now, now))"
new = "config.DEFAULT_ADMIN_PIN, now, now))\n            cursor.execute(\"\"\"\n                INSERT INTO users (id, name, role, pin, created_at, updated_at)\n                VALUES (?, ?, ?, ?, ?, ?)\n            \"\"\", (str(uuid.uuid4()), config.DEFAULT_VIEWER_NAME, config.DEFAULT_VIEWER_ROLE, config.DEFAULT_VIEWER_PIN, now, now))"

content = content.replace(old, new, 1)

with open("C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py", "w", encoding="utf-8") as f:
    f.write(content)
print("Done")
