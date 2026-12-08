with open("flask_app.py", "r") as f:
    content = f.read()

# Add get_placeholder function before init_db
placeholder_func = '''
def get_placeholder():
    """Return the correct SQL parameter placeholder for the current database type."""
    return "%s" if DB_TYPE == "postgres" else "?"
'''

content = content.replace(
    "def init_db():",
    placeholder_func + "\ndef init_db():"
)

with open("flask_app.py", "w") as f:
    f.write(content)

print("Added get_placeholder function")
