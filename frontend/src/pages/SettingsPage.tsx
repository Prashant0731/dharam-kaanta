import { FC, useState, useEffect } from 'react';
import { 
  Building, 
  Package, 
  Users, 
  Database, 
  Lock, 
  Plus, 
  Trash2, 
  Download, 
  Upload,
  Save,
  Key,
  Truck,
  User,
  FileText
} from 'lucide-react';
import { clsx } from 'clsx';
import { Settings } from '../types';
import { getSettings, updateSettings, getUsers, addUser, updateUser, deleteUser } from '../services/storage';
import { downloadBackup, restoreBackup, exportEntriesCSV } from '../services/backup';
import { updatePin } from '../services/pinLock';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';

export const SettingsPage: FC = () => {
  const [settings, setSettingsState] = useState<Settings | null>(null);
  const [activeTab, setActiveTab] = useState<'branding' | 'presets' | 'backup' | 'users' | 'pin'>('branding');
  
  // Form states
  const [branding, setBranding] = useState({ title: '', subtitle: '', address: '', gst: '' });
  const [newMaterial, setNewMaterial] = useState('');
  const [newParty, setNewParty] = useState('');
  const [newVehicle, setNewVehicle] = useState('');
  const [newOperator, setNewOperator] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'operator'>('operator');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Load settings
  useEffect(() => {
    const s = getSettings();
    setSettingsState(s);
    setBranding({ title: s.title, subtitle: s.subtitle, address: s.address, gst: s.gst });
  }, []);

  const handleBrandingChange = (field: string, value: string) => {
    setBranding(prev => ({ ...prev, [field]: value }));
  };

  const saveBranding = () => {
    updateSettings(branding);
    setSettingsState(prev => prev ? { ...prev, ...branding } : null);
    alert('Company details saved!');
  };

  const addPresetItem = (key: keyof Pick<Settings, 'materials' | 'parties' | 'vehicles' | 'operators'>, value: string, setter: (v: string) => void) => {
    if (!value.trim()) return;
    const current = settings?.[key] || [];
    if (current.includes(value.trim())) {
      alert('Already exists!');
      return;
    }
    updateSettings({ [key]: [...current, value.trim()] });
    setSettingsState(prev => prev ? { ...prev, [key]: [...current, value.trim()] } : null);
    setter('');
    alert('Added \"' + value.trim() + '\"');
  };

  const removePresetItem = (key: keyof Pick<Settings, 'materials' | 'parties' | 'vehicles' | 'operators'>, index: number) => {
    const current = settings?.[key] || [];
    const updated = current.filter((_, i) => i !== index);
    updateSettings({ [key]: updated });
    setSettingsState(prev => prev ? { ...prev, [key]: updated } : null);
  };

  const handleDownloadBackup = () => {
    downloadBackup();
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const result = await restoreBackup(file, restoreMode);
    if (result.success) {
      alert(result.message);
      window.location.reload();
    } else {
      alert(result.message);
    }
    e.target.value = '';
  };

  const handleExportCSV = () => {
    exportEntriesCSV();
  };

  const handleClearAllData = () => {
    setShowClearConfirm(true);
  };

  const handleAddUser = () => {
    if (!newUserName.trim()) return;
    addUser({ name: newUserName.trim(), role: newUserRole });
    setNewUserName('');
    setNewUserRole('operator');
    setSettingsState(getSettings());
  };

  const handleUpdateUserRole = (id: string, role: 'admin' | 'operator') => {
    updateUser(id, { role });
    setSettingsState(getSettings());
  };

  const handleDeleteUser = (id: string) => {
    deleteUser(id);
    setSettingsState(getSettings());
  };

  const handleUpdatePin = () => {
    if (newPin !== confirmPin) {
      setPinError('PINs do not match');
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setPinError('PIN must be 4 digits');
      return;
    }
    updatePin(newPin);
    setNewPin('');
    setConfirmPin('');
    setPinError('');
    alert('PIN updated!');
  };

  return (
    <div className="view-section active" id="view-settings">
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">
            <span>??</span>
            <span>Settings</span>
          </div>
        </div>

        <div className="panel-body">
          {/* Settings Tabs */}
          <div className="flex gap-2 mb-6 border-b border-border-soft">
            {[
              { id: 'branding', label: '?? Branding', icon: Building },
              { id: 'presets', label: '?? Presets', icon: Package },
              { id: 'backup', label: '?? Backup/Restore', icon: Database },
              { id: 'users', label: '?? Users', icon: Users },
              { id: 'pin', label: '?? PIN Lock', icon: Lock },
            ].map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'subtle'}
                size="sm"
                onClick={() => setActiveTab(tab.id as any)}
                className={clsx('sub-tab-btn', activeTab === tab.id && 'active')}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Branding Tab */}
          {activeTab === 'branding' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="text-lg font-semibold text-navy-deep">Company Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Company Title"
                  value={branding.title}
                  onChange={(e) => handleBrandingChange('title', e.target.value)}
                  placeholder="Dharam Kaanta"
                />
                <Input
                  label="Subtitle"
                  value={branding.subtitle}
                  onChange={(e) => handleBrandingChange('subtitle', e.target.value)}
                  placeholder="Weighbridge Management System"
                />
                <Input
                  label="Address"
                  value={branding.address}
                  onChange={(e) => handleBrandingChange('address', e.target.value)}
                  placeholder="Company address"
                />
                <Input
                  label="GSTIN"
                  value={branding.gst}
                  onChange={(e) => handleBrandingChange('gst', e.target.value)}
                  placeholder="GST Identification Number"
                />
              </div>
              <Button onClick={saveBranding}>
                <Save className="w-4 h-4" />
                Save Company Details
              </Button>
            </div>
          )}

          {/* Presets Tab */}
          {activeTab === 'presets' && (
            <div className="space-y-6 max-w-3xl">
              {[
                { key: 'materials', label: 'Materials', icon: Package, value: newMaterial, onChange: setNewMaterial },
                { key: 'parties', label: 'Parties', icon: Users, value: newParty, onChange: setNewParty },
                { key: 'vehicles', label: 'Vehicles', icon: Truck, value: newVehicle, onChange: setNewVehicle },
                { key: 'operators', label: 'Operators', icon: User, value: newOperator, onChange: setNewOperator },
              ].map(({ key, label, icon: Icon, value, onChange }) => (
                <div key={key} className="bg-slate-50 rounded-lg p-4 border border-border-soft">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-5 h-5 text-navy-mid" />
                    <h4 className="font-semibold text-navy-deep">{label}</h4>
                  </div>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={'Add ' + label.slice(0, -1).toLowerCase() + '...'}
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                    />
                    <Button size="sm" onClick={() => addPresetItem(key as any, value, onChange)}>
                      <Plus className="w-4 h-4" />
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(settings?.[key] as string[] || []).map((item: string, idx: number) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-slate-300 rounded-full text-sm">
                        {item}
                        <button
                          type="button"
                          onClick={() => removePresetItem(key as any, idx)}
                          className="text-red-500 hover:text-red-700 ml-1"
                        >
                          ?
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Backup Tab */}
          {activeTab === 'backup' && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-slate-50 rounded-lg p-6 border border-border-soft">
                <h3 className="text-lg font-semibold text-navy-deep mb-4 flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Download Backup
                </h3>
                <p className="text-slate-600 mb-4">Download a complete backup of all data including entries, settings, and users.</p>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={handleDownloadBackup} className="px-6 py-3">
                    <Download className="w-5 h-5 mr-2" />
                    Download Full JSON Backup
                  </Button>
                  <Button variant="subtle" onClick={handleExportCSV} className="px-6 py-3">
                    <FileText className="w-5 h-5 mr-2" />
                    Export Entries as CSV
                  </Button>
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-6 border border-border-soft">
                <h3 className="text-lg font-semibold text-navy-deep mb-4 flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Restore from Backup
                </h3>
                <div className="mb-3">
                  <label className="block text-sm font-medium text-navy-deep mb-1">Restore Mode</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="restoreMode"
                        value="merge"
                        checked={restoreMode === 'merge'}
                        onChange={() => setRestoreMode('merge')}
                        className="text-blue-600"
                      />
                      <span>Merge (add new entries)</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="restoreMode"
                        value="replace"
                        checked={restoreMode === 'replace'}
                        onChange={() => setRestoreMode('replace')}
                        className="text-blue-600"
                      />
                      <span>Replace All (overwrite)</span>
                    </label>
                  </div>
                </div>
                <input
                  type="file"
                  accept=".json"
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  onChange={handleRestoreBackup}
                />
                <p className="text-xs text-slate-500 mt-2">Select a JSON backup file to restore.</p>
              </div>

              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <h3 className="text-lg font-semibold text-red-700 mb-3 flex items-center gap-2">
                  <Trash2 className="w-5 h-5" />
                  Danger Zone
                </h3>
                <p className="text-red-600 mb-4">This will permanently delete ALL saved entries and photos.</p>
                <Button 
                  variant="danger" 
                  onClick={handleClearAllData}
                  style={{ background: 'var(--red-delete)' }}
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Data
                </Button>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-slate-50 rounded-lg p-4 border border-border-soft">
                <h3 className="text-lg font-semibold text-navy-deep mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add User
                </h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  <input
                    type="text"
                    className="flex-1 min-w-[200px] px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="User name"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                  />
                  <select
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as 'admin' | 'operator')}
                  >
                    <option value="operator">Operator</option>
                    <option value="admin">Admin</option>
                  </select>
                  <Button onClick={handleAddUser}>
                    <Plus className="w-4 h-4" />
                    Add User
                  </Button>
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-4 border border-border-soft">
                <h3 className="text-lg font-semibold text-navy-deep mb-4">Existing Users</h3>
                <div className="space-y-2">
                  {getUsers().map(user => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{user.name}</span>
                        <span className={clsx(
                          'px-2 py-0.5 text-xs font-medium rounded-full',
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        )}>
                          {user.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={user.role}
                          onChange={(e) => handleUpdateUserRole(user.id, e.target.value as 'admin' | 'operator')}
                          className="px-2 py-1 border border-slate-300 rounded text-sm"
                        >
                          <option value="operator">Operator</option>
                          <option value="admin">Admin</option>
                        </select>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PIN Lock Tab */}
          {activeTab === 'pin' && (
            <div className="max-w-md">
              <div className="bg-slate-50 rounded-lg p-6 border border-border-soft text-center">
                <Lock className="w-12 h-12 text-navy-mid mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-navy-deep mb-2">4-Digit PIN Lock</h3>
                <p className="text-slate-600 mb-6">Set a 4-digit PIN to lock the system. The PIN will be required on startup.</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-navy-deep mb-1">New PIN</label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 text-center text-2xl letter-spacing-wider border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={4}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="••••"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy-deep mb-1">Confirm PIN</label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 text-center text-2xl letter-spacing-wider border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={4}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="••••"
                    />
                  </div>
                  {pinError && (
                    <p className="text-red-600 text-sm">{pinError}</p>
                  )}
                  <Button onClick={handleUpdatePin} className="w-full">
                    <Key className="w-4 h-4" />
                    Update PIN
                  </Button>
                </div>
                
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-sm text-slate-500">
                    Current PIN: <code className="font-mono text-navy-deep">{settings?.pin || '1234'}</code>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Default PIN is 1234</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clear All Data Confirm Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear All Data (Step 1/2)"
        size="sm"
      >
        <p className="text-slate-600">This will permanently delete ALL saved entries and photos. Continue?</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowClearConfirm(false)}>Cancel</Button>
          <Button 
            variant="danger" 
            style={{ background: 'var(--red-delete)' }}
            onClick={() => {
              setShowClearConfirm(false);
              setTimeout(() => {
                if (confirm('Are you 100% sure? This cannot be undone.')) {
                  localStorage.removeItem('dharam_kaanta_entries');
                  alert('All data cleared.');
                  window.location.reload();
                }
              }, 100);
            }}
          >
            Continue
          </Button>
        </div>
      </Modal>
    </div>
  );
};
