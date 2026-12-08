import re

with open('flask_app.py', 'r') as f:
    content = f.read()

# Fix get_entries function using regex with flexible whitespace
# Find the function and replace the query building part

# Pattern to match from 'def get_entries():' to the cursor.execute line
# We'll use a more targeted approach - just replace the query building lines

# Replace the get_entries query building block
# Match: query = \"SELECT ...\" ... params = [] ... query += ... LIMIT %s OFFSET %s
pattern = re.compile(
    r'(def get_entries\(\):.*?query = \"SELECT \* FROM entries WHERE 1=1\"\s*params = \[\])(.*?)(\s*cursor\.execute\(query, params\))',
    re.DOTALL
)

def replace_get_entries(match):
    prefix = match.group(1)
    middle = match.group(2)
    suffix = match.group(3)
    
    # Replace %s with {ph} in the middle part
    new_middle = middle.replace('%s', '{ph}')
    # Add ph = get_placeholder() after params = []
    new_middle = re.sub(
        r'(params = \[\])',
        r'\1\n      ph = get_placeholder()',
        new_middle
    )
    # Convert query += \"...\" to query += f\"...\"
    new_middle = re.sub(
        r'query \+= \"([^\"]*)\"',
        r'query += f\"\1\"',
        new_middle
    )
    
    return prefix + new_middle + suffix

content = pattern.sub(replace_get_entries, content)

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Regex fix applied!')
