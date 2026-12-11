import re
content = open('flask_app.py').read()

# Fix settings_to_dict - add timezone and timeFormat
old = '''    return {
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
        "createdAt": d.get("created_at"),
        "updatedAt": d.get("updated_at"),
    }'''

new = '''    return {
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
    }'''

if old in content:
    content = content.replace(old, new)
    print('settings_to_dict updated')
else:
    print('settings_to_dict NOT found')

# Fix field_mapping in update_settings
old2 = '''    field_mapping = {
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
    }'''

new2 = '''    field_mapping = {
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
    }'''

if old2 in content:
    content = content.replace(old2, new2)
    print('field_mapping updated')
else:
    print('field_mapping NOT found')

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Done')
