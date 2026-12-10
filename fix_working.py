# -*- coding: utf-8 -*-
import re

# Fix WorkingPage.tsx - change 'New Entry - Weighbridge' to simpler text
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\WorkingPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Find and replace the panel title
old_title = '{editingId ? Editing  : \"New Entry - Weighbridge\"}'
new_title = '{editingId ? Editing  : \"New Entry\"}'
content = content.replace(old_title, new_title)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\WorkingPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('WorkingPage.tsx fixed')
