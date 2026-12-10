# -*- coding: utf-8 -*-
import re

# Fix DashboardPage.tsx - replace ChevronsLeft with em dash
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\DashboardPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the ChevronsLeft placeholder with an em dash
old = '<span className=\'thumb-placeholder\'><ChevronsLeft className="w-4 h-4" /></span>'
new = '<span className=\'thumb-placeholder\'>—</span>'
content = content.replace(old, new)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\DashboardPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('DashboardPage.tsx fixed')
