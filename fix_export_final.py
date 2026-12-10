with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'r') as f:
    content = f.read()

# Fix export_pdf to convert createdAt to string if it's a datetime - EXACT MATCH
# The file uses 'C' (single quotes) around C
old_pdf_created = '        pdf.cell(col_widths[10], 6, entry.get(\"createdAt\") or \"-\", 1, 0, \'C\', True)'
new_pdf_created = '''        created_at = entry.get(\"createdAt\")
        if hasattr(created_at, \"strftime\"):
            created_at_str = created_at.strftime(\"%Y-%m-%d %H:%M:%S\")
        elif created_at:
            created_at_str = str(created_at)
        else:
            created_at_str = \"-\"
        pdf.cell(col_widths[10], 6, created_at_str, 1, 0, \'C\', True)'''

content = content.replace(old_pdf_created, new_pdf_created)

# Fix export_word to convert createdAt to string if it's a datetime
old_word_created = 'row[10].text = entry.get(\"createdAt\") or \"-\"'
new_word_created = '''created_at_val = entry.get(\"createdAt\")
        if hasattr(created_at_val, \"strftime\"):
            row[10].text = created_at_val.strftime(\"%Y-%m-%d %H:%M:%S\")
        elif created_at_val:
            row[10].text = str(created_at_val)
        else:
            row[10].text = \"-\"'''

content = content.replace(old_word_created, new_word_created)

with open('C:/Users/prash/Desktop/NITIN/TL/backend/flask_app.py', 'w') as f:
    f.write(content)

print('Fixed export functions')
