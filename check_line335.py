with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    lines = f.readlines()

# Check line 335 area
for i in range(330, 345):
    print(f'{i+1}: {lines[i].rstrip()}')
