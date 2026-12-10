# -*- coding: utf-8 -*-
import re

# Fix App.tsx - pass loggedInUser to ActiveViewComponent
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Find and replace the ActiveViewComponent line
old = '<ActiveViewComponent />'
new = '<ActiveViewComponent loggedInUser={loggedInUser} />'
content = content.replace(old, new)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('App.tsx fixed')
