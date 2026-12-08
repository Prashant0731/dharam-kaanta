import { FC, useState, useEffect } from 'react';
import { Plus, Trash2, Download, Upload, Save, UserPlus, UserX, User as UserIcon, Edit2, } from 'lucide-react';
import { Settings, User as UserType, UserRole } from '../types';
import { getSettings, updateSettings } from '../services/storage';
import { getUsers, addUser, updateUser, deleteUser } from '../services/storage';
import { downloadBackup, restoreBackup } from '../services/backup';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';

export const SettingsPage: FC = () => {
  const [settings, setSettingsState] = useState<Settings | null>(null);
  const [users, setUsers] = useState<UserType[]>([]);
  
  // Form states for company details
  const [branding, setBranding] = useState({ title: '', subtitle: '', address: '', gst: '' });
  const [newParty, setNewParty] = useState('');
  const [newMaterial, setNewMaterial] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearConfirm2, setShowClearConfirm2] = useState(false);

  // Users management states
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('operator');
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState<UserRole>('operator');
  const [showDeleteUserConfirm, setShowDeleteUserConfirm] = useState<string | null>(null);

  // Load settings and users
  useEffect(() => {
    const s = getSettings();
    setSettingsState(s);
    setBranding({ title: s.title, subtitle: s.subtitle, address: s.address, gst: s.gst });
    
    const u = getUsers();
    setUsers(u);
  }, []);

  // Listen for storage changes to refresh settings and users
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dharam_kaanta_settings' && e.newValue) {
        try {
          const newSettings = JSON.parse(e.newValue);
          setSettingsState(newSettings);
          setBranding({ title: newSettings.title, subtitle: newSettings.subtitle, address: newSettings.address, gst: newSettings.gst });
        } catch {
        }
      }
      if (e.key === 'dharam_kaanta_users' && e.newValue) {
        try {
          const newUsers = JSON.parse(e.newValue);
          setUsers(newUsers);
        } catch {
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleBrandingChange = (field: string, value: string) => {
    setBranding(prev => ({ ...prev, [field]: value }));
  };

  const saveBranding = () => {
    updateSettings(branding);
    setSettingsState(prev => prev ? { ...prev, ...branding } : null);
    alert('Company details saved!');
  };

  const addPresetItem = (key: 'parties' | 'materials', value: string, setter: (v: string) => void) => {
    if (!value.trim()) return;
    const current = settings?.[key] || [];
    if ((current as string[]).includes(value.trim())) {
      alert('Already exists!');
      return;
    }
    updateSettings({ [key]: [...current, value.trim()] });
    setSettingsState(prev => prev ? { ...prev, [key]: [...current, value.trim()] } : null);
    setter('');
    alert('Added "' + value.trim() + '"');
  };

  const removePresetItem = (key: 'parties' | 'materials', index: number) => {
    const current = settings?.[key] || [];
    const updated = (current as string[]).filter((_, i) => i !== index);
    updateSettings({ [key]: updated });
    setSettingsState(prev => prev ? { ...prev, [key]: updated } : null);
  };

  const handleDownloadBackup = () => {
    downloadBackup();
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const result = await restoreBackup(file, 'merge');
    if (result.success) {
      alert(result.message);
      window.location.reload();
    } else {
      alert(result.message);
    }
    e.target.value = '';
  };

  const handleClearAllData = () => {
    setShowClearConfirm(true);
  };

  const confirmClearAllData = () => {
    setShowClearConfirm(false);
    setShowClearConfirm2(true);
  };

  const executeClearAllData = () => {
    localStorage.removeItem('dharam_kaanta_entries');
    localStorage.removeItem('dharam_kaanta_settings');
    localStorage.removeItem('dharam_kaanta_users');
    localStorage.removeItem('dharam_kaanta_pin');
    localStorage.removeItem('dharam_kaanta_pin_locked');
    setShowClearConfirm2(false);
    window.location.reload();
  };

  // Users management functions
  const handleAddUser = () => {
    if (!newUserName.trim()) {
      alert('Please enter a name');
      return;
    }
    const newUser = addUser({ name: newUserName.trim(), role: newUserRole });
    setUsers(prev => [...prev, newUser]);
    setNewUserName('');
    setNewUserRole('operator');
    setShowAddUser(false);
    alert('User added!');
  };

  const handleEditUser = (user: UserType) => {
    setEditingUser(user);
    setEditUserName(user.name);
    setEditUserRole(user.role);
  };

  const handleUpdateUser = () => {
    if (!editingUser || !editUserName.trim()) return;
    updateUser(editingUser.id, { name: editUserName.trim(), role: editUserRole });
    setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, name: editUserName.trim(), role: editUserRole } : u));
    setEditingUser(null);
    setEditUserName('');
    setEditUserRole('operator');
    alert('User updated!');
  };

  const handleDeleteUser = (userId: string) => {
    setShowDeleteUserConfirm(userId);
  };

  const confirmDeleteUser = () => {
    if (!showDeleteUserConfirm) return;
    deleteUser(showDeleteUserConfirm);
    setUsers(prev => prev.filter(u => u.id !== showDeleteUserConfirm));
    setShowDeleteUserConfirm(null);
    alert('User deleted!');
  };

  return (
    <div className="view-section active" id="view-settings">
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">Settings & Data Management</div>
        </div>
        <div className="panel-body" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
          {/* Left Column */}
          <div className="form-grid" style={{display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{color: 'var(--navy-deep)'}}>Kaanta / Company Details</h3>
            <div>
              <label style={{fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '4px'}}>Weighbridge Name</label>
              <input type="text" id="setTitle" className="field-input" value={branding.title} onChange={(e) => handleBrandingChange('title', e.target.value)} />
            </div>
            <div>
              <label style={{fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '4px'}}>Tagline</label>
              <input type="text" id="setSubtitle" className="field-input" value={branding.subtitle} onChange={(e) => handleBrandingChange('subtitle', e.target.value)} />
            </div>
            <div>
              <label style={{fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '4px'}}>Address & Contact (Printed on Slips)</label>
              <input type="text" id="setAddress" className="field-input" placeholder="e.g. NH-10, Rohtak, Haryana - Mob: 98XXXXXXXX" value={branding.address} onChange={(e) => handleBrandingChange('address', e.target.value)} />
            </div>
            <Button type="button" className="btn-primary" onClick={saveBranding} style={{background: 'var(--green-save)'}}>
              <Save className="w-4 h-4" />
              Save Company Details
            </Button>

            <hr style={{border: 'none', borderTop: '1px solid #cbd5e1'}} />
            <h3 style={{color: 'var(--navy-deep)'}}>Backup & Database</h3>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: '8px'}}>
              <Button type="button" className="btn-primary" onClick={handleDownloadBackup}>
                <Download className="w-4 h-4" />
                Download Full Backup (JSON)
              </Button>
              <Button type="button" className="btn-primary" style={{background: '#0d9488'}} onClick={() => document.getElementById('restoreJsonFile')?.click()}>
                <Upload className="w-4 h-4" />
                Restore Backup (JSON)
              </Button>
              <input type="file" id="restoreJsonFile" accept=".json" hidden onChange={handleRestoreBackup} />
              <Button type="button" className="btn-primary" style={{background: 'var(--purple-report)'}} onClick={() => window.dispatchEvent(new CustomEvent('dharam-kaanta-load-demo'))}>
                Load Demo Data
              </Button>
              <Button type="button" className="btn-primary" style={{background: 'var(--red-delete)'}} onClick={handleClearAllData}>
                <Trash2 className="w-4 h-4" />
                Clear All Data
              </Button>
            </div>
          </div>

          {/* Right Column - Users Management & Presets */}
          <div className="form-grid" style={{display: 'flex', flexDirection: 'column', gap: '14px'}}>
            {/* Users Management */}
            <div>
              <h3 style={{color: 'var(--navy-deep)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                <UserPlus className="w-5 h-5" />
                User Management
              </h3>
              
              {/* Add User Form */}
              {!showAddUser && !editingUser && (
                <Button type="button" className="btn-primary" onClick={() => setShowAddUser(true)} style={{width: '100%'}}>
                  <UserPlus className="w-4 h-4" />
                  Add New User
                </Button>
              )}
              
              {showAddUser && (
                <div style={{display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', background: '#f8fafd', border: '1px solid #cbd5e1', borderRadius: '8px'}}>
                  <div style={{display: 'flex', gap: '8px'}}>
                    <input type="text" className="field-input" placeholder="User Name" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddUser()} style={{flex: 1}} />
                    <select className="field-input" value={newUserRole} onChange={(e) => setNewUserRole(e.target.value as UserRole)} style={{width: '130px'}}>
                      <option value="operator">Operator</option>
                      <option value="admin">Admin</option>
                    </select>
                    <Button type="button" className="btn-primary" onClick={handleAddUser} style={{background: 'var(--green-save)'}}>
                      <Save className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="subtle" onClick={() => { setShowAddUser(false); setNewUserName(''); }}>
                      <UserX className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
              
              {editingUser && (
                <div style={{display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', background: '#fef9e7', border: '1px solid #f5d087', borderRadius: '8px'}}>
                  <div style={{display: 'flex', gap: '8px'}}>
                    <input type="text" className="field-input" placeholder="User Name" value={editUserName} onChange={(e) => setEditUserName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleUpdateUser()} style={{flex: 1}} />
                    <select className="field-input" value={editUserRole} onChange={(e) => setEditUserRole(e.target.value as UserRole)} style={{width: '130px'}}>
                      <option value="operator">Operator</option>
                      <option value="admin">Admin</option>
                    </select>
                    <Button type="button" className="btn-primary" onClick={handleUpdateUser} style={{background: 'var(--green-save)'}}>
                      <Save className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="subtle" onClick={() => { setEditingUser(null); setEditUserName(''); }}>
                      <UserX className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Users List */}
              <div style={{marginTop: '12px'}}>
                {users.map((user) => (
                  <div key={user.id} className="preset-tag" style={{display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', width: '100%', boxSizing: 'border-box', marginBottom: '6px'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '8px', flex: 1}}>
                      <UserIcon className="w-4 h-4 text-slate-500" />
                      <span style={{fontWeight: '600'}}>{user.name}</span>
                      <span style={{fontSize: '11px', padding: '2px 8px', borderRadius: '9999px', background: user.role === 'admin' ? '#fef3c7' : '#dbeafe', color: user.role === 'admin' ? '#92400e' : '#1e40af', fontWeight: '700', textTransform: 'uppercase'}}>
                        {user.role}
                      </span>
                    </div>
                    <Button type="button" variant="subtle" size="sm" onClick={() => handleEditUser(user)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="danger" size="sm" onClick={() => handleDeleteUser(user.id)}>
                      <UserX className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {users.length === 0 && (
                  <div style={{padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '13px'}}>
                    No users yet. Click "Add New User" to create one.
                  </div>
                )}
              </div>
            </div>

            <hr style={{border: 'none', borderTop: '1px solid #cbd5e1'}} />
            
            {/* Party Name Presets */}
            <div>
              <h3 style={{color: 'var(--navy-deep)', marginBottom: '8px'}}>Party Name Presets</h3>
              <div style={{display: 'flex', gap: '8px'}}>
                <input type="text" id="addPartyInput" className="field-input" placeholder="Add Party..." value={newParty} onChange={(e) => setNewParty(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPresetItem('parties', newParty, setNewParty)} />
                <Button type="button" className="btn-primary" onClick={() => addPresetItem('parties', newParty, setNewParty)}>
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>
              <div className="preset-tags" id="partyPresetTags">
                {(settings?.parties || []).map((item, idx) => (
                  <span key={idx} className="preset-tag" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '9999px', fontSize: '13px'}}>
                    {item}
                    <button type="button" onClick={() => removePresetItem('parties', idx)} style={{color: '#ef4444', background: 'none', border: 'none', padding: '0', cursor: 'pointer', fontSize: '16px', lineHeight: 1}}>x</button>
                  </span>
                ))}
              </div>
            </div>
            <hr style={{border: 'none', borderTop: '1px solid #cbd5e1'}} />
            {/* Material Presets */}
            <div>
              <h3 style={{color: 'var(--navy-deep)', marginBottom: '8px'}}>Material Presets</h3>
              <div style={{display: 'flex', gap: '8px'}}>
                <input type="text" id="addMaterialInput" className="field-input" placeholder="Add Material..." value={newMaterial} onChange={(e) => setNewMaterial(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPresetItem('materials', newMaterial, setNewMaterial)} />
                <Button type="button" className="btn-primary" onClick={() => addPresetItem('materials', newMaterial, setNewMaterial)}>
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>
              <div className="preset-tags" id="materialPresetTags">
                {(settings?.materials || []).map((item, idx) => (
                  <span key={idx} className="preset-tag" style={{display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '9999px', fontSize: '13px'}}>
                    {item}
                    <button type="button" onClick={() => removePresetItem('materials', idx)} style={{color: '#ef4444', background: 'none', border: 'none', padding: '0', cursor: 'pointer', fontSize: '16px', lineHeight: 1}}>x</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clear Confirm Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear All Data"
        size="sm"
      >
        <p className="text-slate-600">
          Are you sure you want to clear ALL data? This will permanently delete all entries, settings, users, and PIN. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowClearConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={confirmClearAllData}>Clear All Data</Button>
        </div>
      </Modal>

      {/* Second Clear Confirm Modal */}
      <Modal
        isOpen={showClearConfirm2}
        onClose={() => setShowClearConfirm2(false)}
        title="Final Confirmation"
        size="sm"
      >
        <p className="text-red-600 font-medium">
          This is your final warning. ALL data will be permanently deleted. Type "DELETE" to confirm:
        </p>
        <input type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg mt-4 mb-4" placeholder="Type DELETE to confirm" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.value === 'DELETE' && executeClearAllData()} />
        <div className="flex justify-end gap-3">
          <Button variant="subtle" onClick={() => setShowClearConfirm2(false)}>Cancel</Button>
          <Button variant="danger" onClick={executeClearAllData}>DELETE EVERYTHING</Button>
        </div>
      </Modal>

      {/* Delete User Confirm Modal */}
      <Modal
        isOpen={showDeleteUserConfirm !== null}
        onClose={() => setShowDeleteUserConfirm(null)}
        title="Delete User"
        size="sm"
      >
        <p className="text-slate-600">Are you sure you want to delete this user? This action cannot be undone.</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowDeleteUserConfirm(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDeleteUser}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};