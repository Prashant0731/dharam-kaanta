import re
with open('DashboardPage.tsx', 'r') as f:
    content = f.read()

# Fix the import section - replace the literal \n with actual newlines
content = content.replace('Trash2,\\n  ChevronLeft,\\n  ChevronRight,\\n  ChevronsLeft,\\n  ChevronsRight,', 'Trash2,\n  ChevronLeft,\n  ChevronRight,\n  ChevronsLeft,\n  ChevronsRight,')

with open('DashboardPage.tsx', 'w') as f:
    f.write(content)
print('Done')
