import json, os
import psycopg2

url = os.getenv('DATABASE_URL')

# Read the file with utf-8-sig to handle BOM
with open('data_export.json', 'r', encoding='utf-8-sig') as f:
    content = f.read()
    data = json.loads(content)

conn = psycopg2.connect(url)
cur = conn.cursor()

# Insert users (skip if exists)
for u in data['users']:
    cur.execute('''
        INSERT INTO users (id, name, role, pin, created_at, updated_at)
        VALUES (%s, %s, %s, %s, %s, %s)
        ON CONFLICT (id) DO NOTHING
    ''', (u['id'], u['name'], u['role'], u['pin'], u['created_at'], u['updated_at']))

# Insert entries (skip if exists)
for e in data['entries']:
    # PostgreSQL expects boolean for 'saved' column
    saved_bool = True if e['saved'] else False
    cur.execute('''
        INSERT INTO entries (id, sno, vehicle, tare, gross, net, money, 
                            vehicle_photo, gross_photo, tare_photo, saved, created_at, updated_at, tyre_type)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ON CONFLICT (id) DO NOTHING
    ''', (e['id'], e['sno'], e['vehicle'], e['tare'], e['gross'], e['net'], e['money'],
          e['vehicle_photo'], e['gross_photo'], e['tare_photo'], 
          saved_bool, e['created_at'], e['updated_at'], e['tyre_type']))

conn.commit()
conn.close()
print('Migration complete!')
