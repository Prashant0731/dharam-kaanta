# Check what users would look like in localStorage
import json
DEFAULT_USERS = [
  {'id': '1', 'name': 'Operator 1', 'role': 'operator'},
  {'id': '2', 'name': 'Admin', 'role': 'admin'}
]
print('Default users in localStorage:')
print(json.dumps(DEFAULT_USERS, indent=2))
print()
print('If you added PRAHSANT_ADMIN, it would be in localStorage at key: dharam_kaanta_users')
print('NOT in the SQLite database (backend/dharam_kaanta.db)')
