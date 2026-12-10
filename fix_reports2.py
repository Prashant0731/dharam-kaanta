# -*- coding: utf-8 -*-
import re

# Fix ReportsPage.tsx - import Activity from lucide-react and use localStorage for admin check
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\ReportsPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix 1: Remove Activity from react import
old_import = 'import { Activity, '
new_import = 'import { '
content = content.replace(old_import, new_import)

# Fix 2: Add Activity to the lucide-react import
old_lucide = 'import { \n  Download, \n  Printer, \n  RefreshCw,\n  FileText,\n  ChevronLeft, \n  ChevronRight,\n} from \"lucide-react\";'
new_lucide = 'import { \n  Download, \n  Printer, \n  RefreshCw,\n  FileText,\n  ChevronLeft, \n  ChevronRight,\n  Activity,\n} from \"lucide-react\";'
content = content.replace(old_lucide, new_lucide)

# Fix 3: Remove the ReportsPageProps interface and loggedInUser prop
old_interface = '''interface ReportsPageProps {
  loggedInUser?: { name: string; role: string } | null;
}

export const ReportsPage: FC<ReportsPageProps> = ({ loggedInUser }) => {
  const [entries, setEntries] = useState<Entry[]>([]);'''
new_interface = '''export const ReportsPage: FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);'''
content = content.replace(old_interface, new_interface)

# Fix 4: Change isAdmin to use localStorage
old_is_admin = \"const isAdmin = loggedInUser?.role === 'admin';\"
new_is_admin = \"const isAdmin = (() => { try { const u = localStorage.getItem('dharam_kaanta_user'); if (u) { const user = JSON.parse(u); return user.role === 'admin'; } } catch {} return false; })();\"
content = content.replace(old_is_admin, new_is_admin)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\ReportsPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('ReportsPage.tsx fixed')
