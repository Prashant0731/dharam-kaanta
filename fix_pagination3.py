# Read the file
with open('C:/Users/prash/Desktop/NITIN/TL/frontend/src/pages/DashboardPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Define the exact patterns to replace for each button
# Button 2: Previous page - replace ChevronsLeft with ChevronLeft
old_prev = '''onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className='page-btn'
            >
              <ChevronsLeft className=\"w-4 h-4\" />'''

new_prev = '''onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className='page-btn'
            >
              <ChevronLeft className=\"w-4 h-4\" />'''

content = content.replace(old_prev, new_prev)

# Button 3: Next page - replace ChevronsLeft with ChevronRight
old_next = '''onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className='page-btn'
            >
              <ChevronsLeft className=\"w-4 h-4\" />'''

new_next = '''onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className='page-btn'
            >
              <ChevronRight className=\"w-4 h-4\" />'''

content = content.replace(old_next, new_next)

# Button 4: Last page - replace ChevronsLeft with ChevronsRight
old_last = '''onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className='page-btn'
            >
              <ChevronsLeft className=\"w-4 h-4\" />'''

new_last = '''onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className='page-btn'
            >
              <ChevronsRight className=\"w-4 h-4\" />'''

content = content.replace(old_last, new_last)

# Write the file
with open('C:/Users/prash/Desktop/NITIN/TL/frontend/src/pages/DashboardPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done')
