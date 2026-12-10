# -*- coding: utf-8 -*-
import re

# Fix BackupPage.tsx - replace emoji with proper icon
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\BackupPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the mangled emoji with Database icon from lucide-react
# The current code has: <span>ðŸ—„ï¸</span>
# We need to replace with <Database className=\"icon\" />
old = '<span>ðŸ—„ï¸</span>'
new = '<Database className=\"icon\" />'
content = content.replace(old, new)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\BackupPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('BackupPage.tsx fixed')
