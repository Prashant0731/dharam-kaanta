import re

with open('flask_app.py', 'r') as f:
    content = f.read()

# Remove duplicate get_placeholder function
content = re.sub(
    r'def get_placeholder\(\):\n    \"\"\"Return the correct SQL parameter placeholder for the current database type.\"\"\"\n    return \"%s\" if DB_TYPE == \"postgres\" else \"\?\"\n\ndef get_placeholder\(\):\n    \"\"\"Return the correct SQL parameter placeholder for the current database type.\"\"\"\n    return \"%s\" if DB_TYPE == \"postgres\" else \"\?\"\n\ndef init_db\(\):',
    'def get_placeholder():\n    \"\"\"Return the correct SQL parameter placeholder for the current database type.\"\"\"\n    return \"%s\" if DB_TYPE == \"postgres\" else \"?\"\n\ndef init_db():',
    content
)

# Fix get_entries function using regex
# Find the get_entries function and replace the query building block
pattern = re.compile(
    r'(def get_entries\(\):.*?query = \"SELECT \* FROM entries WHERE 1=1\"\n\s+params = \[\]\n\s+)(.*?)(\s+cursor\.execute\(query, params\))',
    re.DOTALL
)

def replace_get_entries(match):
    prefix = match.group(1)
    middle = match.group(2)
    suffix = match.group(3)
    
    # Replace all %s with get_placeholder() in the middle part
    new_middle = middle.replace('%s', '{ph}')
    # Add ph = get_placeholder() after params = []
    new_middle = re.sub(
        r'(params = \[\]\n\s+)',
        r'\1ph = get_placeholder()\n\1',
        new_middle
    )
    # Convert query += \"...\" to query += f\"...\"
    new_middle = re.sub(
        r'query \+= \"([^\"]*\{ph\}[^\"]*)\"',
        r'query += f\"\1\"',
        new_middle
    )
    
    return prefix + new_middle + suffix

content = pattern.sub(replace_get_entries, content)

with open('flask_app.py', 'w') as f:
    f.write(content)

print('Regex fix applied!')
