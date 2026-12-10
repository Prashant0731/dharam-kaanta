# -*- coding: utf-8 -*-
import re

# Fix SearchPage.tsx - replace thumb-placeholder with em dash
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\SearchPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the placeholder with an em dash
old = '<span className=\'thumb-placeholder\'>â€”</span>'
new = '<span className=\'thumb-placeholder\'>—</span>'
content = content.replace(old, new)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\SearchPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('SearchPage.tsx fixed')
