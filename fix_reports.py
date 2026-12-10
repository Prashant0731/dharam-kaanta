# -*- coding: utf-8 -*-
import re

# Fix ReportsPage.tsx - add loggedInUser prop and Audit tab for admin
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\ReportsPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update the import section to add Activity import
old_import = 'import { '
new_import = 'import { Activity, '
content = content.replace(old_import, new_import, 1)

# 2. Update the component interface to accept loggedInUser prop
old_interface = 'export const ReportsPage: FC = () => {'
new_interface = '''interface ReportsPageProps {
  loggedInUser?: { name: string; role: string } | null;
}

export const ReportsPage: FC<ReportsPageProps> = ({ loggedInUser }) => {'''
content = content.replace(old_interface, new_interface)

# 3. Add isAdmin check
old_state = 'const [isLoading, setIsLoading] = useState(true);'
new_state = '''const [isLoading, setIsLoading] = useState(true);
  const isAdmin = loggedInUser?.role === 'admin';'''
content = content.replace(old_state, new_state)

# 4. Update the activeTab type to include 'audit'
old_tab_type = 'const [activeTab, setActiveTab] = useState<\'log\' | \'material\' | \'overall\' | \'vehicle\'>(\'log\');'
new_tab_type = 'const [activeTab, setActiveTab] = useState<\'log\' | \'material\' | \'overall\' | \'vehicle\' | \'audit\'>(\'log\');'
content = content.replace(old_tab_type, new_tab_type)

# 5. Add the Audit tab button in the sub-tabs section (after Vehicle tab)
old_tabs = '''            <Button
              variant={activeTab === 'vehicle' ? 'primary' : 'subtle'}
              size=\"sm\"
              onClick={() => setActiveTab('vehicle')}
              className={clsx('sub-tab-btn', activeTab === 'vehicle' && 'active')}
            >
              4. Vehicle Round Count
            </Button>
          </div>'''
new_tabs = '''            <Button
              variant={activeTab === 'vehicle' ? 'primary' : 'subtle'}
              size=\"sm\"
              onClick={() => setActiveTab('vehicle')}
              className={clsx('sub-tab-btn', activeTab === 'vehicle' && 'active')}
            >
              4. Vehicle Round Count
            </Button>
            {isAdmin && (
              <Button
                variant={activeTab === 'audit' ? 'primary' : 'subtle'}
                size=\"sm\"
                onClick={() => setActiveTab('audit')}
                className={clsx('sub-tab-btn', activeTab === 'audit' && 'active')}
              >
                <Activity className=\"w-4 h-4 mr-1\" />
                5. Audit Trail
              </Button>
            )}
          </div>'''
content = content.replace(old_tabs, new_tabs)

# 6. Add the Audit tab content (before the closing of reportPrintWrapper)
old_content_end = '''            </div>

          </div>'''
new_content_end = '''            </div>

            {/* Audit Tab */}
            <div id=\"rep-tab-audit\" className=\"table-scroll\" style={{ display: activeTab === 'audit' ? 'block' : 'none' }}>
              <table className=\"data-table\">
                <thead>
                  <tr>
                    <th>Date & Time</th><th>Action</th><th>User</th><th>Details</th>
                  </tr>
                </thead>
                <tbody id=\"repAuditBody\">
                  <tr>
                    <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                      Audit trail functionality would be implemented here with backend integration.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>'''
content = content.replace(old_content_end, new_content_end)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\pages\ReportsPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('ReportsPage.tsx fixed')
