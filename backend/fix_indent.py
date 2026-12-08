with open("flask_app.py", "r") as f:
    lines = f.readlines()

# Fix the indentation of ph = get_placeholder()
new_lines = []
for line in lines:
    if line.strip() == "ph = get_placeholder()" and line.startswith("  "):
        # Replace with correct indentation (6 spaces)
        new_lines.append("      ph = get_placeholder()\n")
    else:
        new_lines.append(line)

with open("flask_app.py", "w") as f:
    f.writelines(new_lines)

print("Fixed indentation")
