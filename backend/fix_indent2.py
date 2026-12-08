with open("flask_app.py", "r") as f:
    content = f.read()

# Fix the indentation - replace the specific line
content = content.replace(
    "      params = []\n        ph = get_placeholder()",
    "      params = []\n      ph = get_placeholder()"
)

with open("flask_app.py", "w") as f:
    f.write(content)

print("Fixed indentation")
