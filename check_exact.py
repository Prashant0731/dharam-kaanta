with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    content = f.read()

# Find the exact content around line 730
idx = content.find('pdf.cell(col_widths[10]')
if idx > 0:
    # Print 300 chars around it
    print(repr(content[max(0,idx-50):idx+300]))
