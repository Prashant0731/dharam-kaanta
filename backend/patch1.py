with open('flask_app.py', 'r') as f:
    lines = f.readlines()

# Find the line with 'tare_photo' migration and add new migrations after it
new_lines = []
i = 0
while i < len(lines):
    new_lines.append(lines[i])
    # After PostgreSQL tare_photo migration - look for the 'pass  # Column already exists' line
    if 'pass  # Column already exists' in lines[i] and i > 0 and 'tare_photo TEXT")' in lines[i-1]:
        # Check if next non-empty line is '    else:'
        j = i + 1
        while j < len(lines) and lines[j].strip() == '':
            j += 1
        if j < len(lines) and lines[j].strip() == 'else:':
            # Add new migrations before the else
            indent = '        '
            new_lines.append(indent + '# Migration: Add party_name column if it does not exist\n')
            new_lines.append(indent + '        try:\n')
            new_lines.append(indent + '            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS party_name TEXT")\n')
            new_lines.append(indent + '        except Exception:\n')
            new_lines.append(indent + '            pass  # Column already exists\n')
            new_lines.append(indent + '\n')
            new_lines.append(indent + '# Migration: Add entry_exit column if it does not exist\n')
            new_lines.append(indent + '        try:\n')
            new_lines.append(indent + '            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS entry_exit TEXT DEFAULT \'Entry\'")\n')
            new_lines.append(indent + '        except Exception:\n')
            new_lines.append(indent + '            pass  # Column already exists\n')
            new_lines.append(indent + '\n')
            new_lines.append(indent + '# Migration: Add remark column if it does not exist\n')
            new_lines.append(indent + '        try:\n')
            new_lines.append(indent + '            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS remark TEXT")\n')
            new_lines.append(indent + '        except Exception:\n')
            new_lines.append(indent + '            pass  # Column already exists\n')
            new_lines.append(indent + '\n')
            new_lines.append(indent + '# Migration: Add operator column if it does not exist\n')
            new_lines.append(indent + '        try:\n')
            new_lines.append(indent + '            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS operator TEXT")\n')
            new_lines.append(indent + '        except Exception:\n')
            new_lines.append(indent + '            pass  # Column already exists\n')
            new_lines.append(indent + '\n')
            new_lines.append(indent + '# Migration: Add invoice_no column if it does not exist\n')
            new_lines.append(indent + '        try:\n')
            new_lines.append(indent + '            cursor.execute("ALTER TABLE entries ADD COLUMN IF NOT EXISTS invoice_no TEXT")\n')
            new_lines.append(indent + '        except Exception:\n')
            new_lines.append(indent + '            pass  # Column already exists\n')
            new_lines.append(indent + '\n')
    i += 1

with open('flask_app.py', 'w') as f:
    f.writelines(new_lines)
print('Step 1 done')
