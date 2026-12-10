import re

with open('C:/Users/prash/Desktop/NITIN/TL/frontend/src/pages/DashboardPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace pagination icons one by one using specific patterns
# Button 1: First page (goToPage(1)) - ChevronsLeft
content = re.sub(
    r'(onClick=\(\) => goToPage\(1\)[\s\S]*?className=\'page-btn\'\s*>)\s*<ChevronsLeft className="w-4 h-4" />',
    r'\1 <ChevronsLeft className="w-4 h-4" />',
    content
)

# Button 2: Previous page (goToPage(currentPage - 1)) - ChevronLeft
content = re.sub(
    r'(onClick=\(\) => goToPage\(currentPage - 1\)[\s\S]*?className=\'page-btn\'\s*>)\s*<ChevronsLeft className="w-4 h-4" />',
    r'\1 <ChevronLeft className="w-4 h-4" />',
    content
)

# Button 3: Next page (goToPage(currentPage + 1)) - ChevronRight
content = re.sub(
    r'(onClick=\(\) => goToPage\(currentPage \+ 1\)[\s\S]*?className=\'page-btn\'\s*>)\s*<ChevronsLeft className="w-4 h-4" />',
    r'\1 <ChevronRight className="w-4 h-4" />',
    content
)

# Button 4: Last page (goToPage(totalPages)) - ChevronsRight
content = re.sub(
    r'(onClick=\(\) => goToPage\(totalPages\)[\s\S]*?className=\'page-btn\'\s*>)\s*<ChevronsLeft className="w-4 h-4" />',
    r'\1 <ChevronsRight className="w-4 h-4" />',
    content
)

with open('C:/Users/prash/Desktop/NITIN/TL/frontend/src/pages/DashboardPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done')
