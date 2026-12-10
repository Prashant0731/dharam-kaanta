with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    lines = f.readlines()

# Find create_entry function and check line numbers
for i, line in enumerate(lines):
    if 'def create_entry' in line or 'data[\"sno\"]' in line or 'sno = data.get' in line or 'get_next_sno()' in line:
        print(f'{i+1}: {line.rstrip()}')
