import json, os
import psycopg2

url = os.getenv('DATABASE_URL')

with open('data_export.json', 'r', encoding='utf-8-sig') as f:
    content = f.read()
    data = json.loads(content)

conn = psycopg2.connect(url)
cur = conn.cursor()

# Clear existing data
cur.execute('DELETE FROM entries')
cur.execute('DELETE FROM users')

# Insert users
for u in data['users']:
    cur.execute('''
        INSERT INTO users (id, name, role, pin, created_at, updated_at)
        VALUES (%s, %s, %s, %s, %s, %s)
        ON CONFLICT (id) DO NOTHING
    ''', (u['id'], u['name'], u['role'], u['pin'], u['created_at'], u['updated_at']))

# Insert entries with CORRECT column order for PostgreSQL
for e in data['entries']:
    saved_bool = True if e['saved'] else False
    cur.execute('''
        INSERT INTO entries (id, sno, tyre_type, vehicle, tare, gross, net, money, 
                            vehicle_photo, gross_photo, saved, created_at, updated_at, tare_photo)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ON CONFLICT (id) DO NOTHING
    ''', (e['id'], e['sno'], e['tyre_type'], e['vehicle'], e['tare'], e['gross'], e['net'], e['money'],
          e['vehicle_photo'], e['gross_photo'], saved_bool, e['created_at'], e['updated_at'], e['tare_photo']))

conn.commit()
conn.close()
print('Migration complete!')
