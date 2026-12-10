with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    lines = f.readlines()

# Check export_pdf function around line 730
for i in range(725, 740):
    if i < len(lines):
        print(f'{i+1}: {lines[i].rstrip()}')
