with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    content = f.read()

# Fix the cursor.execute line to use the sno variable instead of data['sno']
old_line = 'cursor.execute(query, (entry_id, data[\"sno\"], data.get(\"tyre_type\", \"Radial\"), data.get(\"vehicle\"), data.get(\"tare\"), data.get(\"gross\"),'
new_line = 'cursor.execute(query, (entry_id, sno, data.get(\"tyre_type\", \"Radial\"), data.get(\"vehicle\"), data.get(\"tare\"), data.get(\"gross\"),'

content = content.replace(old_line, new_line)

with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'w') as f:
    f.write(content)

print('Fixed line 335')
