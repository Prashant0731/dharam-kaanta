with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    content = f.read()

# Find the position after user_to_dict function ends (before the comment line)
marker = '# ... rest of the file remains the same'
pos = content.find(marker)
if pos > 0:
    # Insert before the marker
    new_func = '''

def get_next_sno():
    """Get the next serial number (sno) for entries"""
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT COALESCE(MAX(sno), 0) as max_sno FROM entries")
        result = cursor.fetchone()
        if DB_TYPE == "postgres":
            max_sno = result["max_sno"] if result else 0
        else:
            max_sno = result["max_sno"] if result else 0
        return max_sno + 1
    finally:
        conn.close()


'''
    content = content[:pos] + new_func + content[pos:]
    with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'w') as f:
        f.write(content)
    print('Function inserted successfully')
else:
    print('Marker not found')
