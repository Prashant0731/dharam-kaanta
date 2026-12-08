import re

with open("flask_app.py", "r") as f:
    lines = f.readlines()

# Find the get_entries function and fix it
in_get_entries = False
found_params = False
new_lines = []
for i, line in enumerate(lines):
    if "def get_entries():" in line:
        in_get_entries = True
    if in_get_entries and "params = []" in line and not found_params:
        new_lines.append(line)
        new_lines.append("      ph = get_placeholder()\n")
        found_params = True
        continue
    if in_get_entries and "%s" in line and "query +=" in line:
        line = line.replace("%s", "{ph}")
        if "query += \"" in line:
            line = line.replace("query += \"", "query += f\"")
    if in_get_entries and "cursor.execute(query, params)" in line:
        in_get_entries = False
        found_params = False
    new_lines.append(line)

with open("flask_app.py", "w") as f:
    f.writelines(new_lines)

print("Fixed get_entries")
