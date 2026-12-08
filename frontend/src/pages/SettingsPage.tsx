import { FC, useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload,
  Save,
} from 'lucide-react';
import { Settings } from '../types';
import { getSettings, updateSettings } from '../services/storage';
import { downloadBackup, restoreBackup } from '../services/backup';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';

export const SettingsPage: FC = () => {
  const [settings, setSettingsState] = useState<Settings | null>(null);
  
  // Form states for company details
  const [branding, setBranding] = useState({ title: '', subtitle: '', address: '', gst: '' });
  const [newParty, setNewParty] = useState('');
  const [newMaterial, setNewMaterial] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearConfirm2, setShowClearConfirm2] = useState(false); // Second confirmation for "Clear All Data"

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

  const addPresetItem = (key: 'materials' | 'parties', value: string, setter: (v: string) => void) => {
    if (!value.trim()) return;
    const current = settings?.[key] || [];
    if (current.includes(value.trim())) {
      alert('Already exists!');
      return;
    }
    updateSettings({ [key]: [...current, value.trim()] });
    setSettingsState(prev => prev ? { ...prev, [key]: [...current, value.trim()] } : null);
    setter('');
    alert('Added "' + value.trim() + '"');
  };

  const removePresetItem = (key: 'materials' | 'parties', index: number) => {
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

  return (
    <div className="view-section active" id="view-settings">
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">Settings & Data Management</div>
        </div>
        <div className="panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
          {/* Left Column */}
          <div className="form-grid" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ color: 'var(--navy-deep)' }}>Kaanta / Company Details</h3>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Weighbridge Name</label>
              <input type="text" id="setTitle" className="field-input" value={branding.title} onChange={(e) => handleBrandingChange('title', e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Tagline</label>
              <input type="text" id="setSubtitle" className="field-input" value={branding.subtitle} onChange={(e) => handleBrandingChange('subtitle', e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Address & Contact (Printed on Slips)</label>
              <input type="text" id="setAddress" className="field-input" placeholder="e.g. NH-10, Rohtak, Haryana | Mob: 98XXXXXXXX" value={branding.address} onChange={(e) => handleBrandingChange('address', e.target.value)} />
            </div>
            <Button type="button" className="btn-primary" onClick={saveBranding} style={{ background: 'var(--green-save)' }}>
              <Save className="w-4 h-4" />
              Save Company Details
            </Button>

            <hr style={{ border: 'none', borderTop: '1px solid #cbd5e1' }} />
            <h3 style={{ color: 'var(--navy-deep)' }}>Backup & Database</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <Button type="button" className="btn-primary" onClick={handleDownloadBackup}>
                <Download className="w-4 h-4" />
                Download Full Backup (JSON)
              </Button>
              <Button type="button" className="btn-primary" style={{ background: '#0d9488' }} onClick={() => document.getElementById('restoreJsonFile')?.click()}>
                <Upload className="w-4 h-4" />
                Restore Backup (JSON)
              </Button>
              <input type="file" id="restoreJsonFile" accept=".json" hidden onChange={handleRestoreBackup} />
              <Button type="button" className="btn-primary" style={{ background: 'var(--purple-report)' }} onClick={() => window.dispatchEvent(new CustomEvent('dharam-kaanta-load-demo'))}>
                Load Demo Data
              </Button>
              <Button type="button" className="btn-primary" style={{ background: 'var(--red-delete)' }} onClick={handleClearAllData}>
                <Trash2 className="w-4 h-4" />
                Clear All Data
              </Button>
            </div>
          </div>

          {/* Right Column */}
          <div className="form-grid" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Party Name Presets */}
            <div>
              <h3 style={{ color: 'var(--navy-deep)', marginBottom: '8px' }}>Party Name Presets</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="text" id="addPartyInput" className="field-input" placeholder="Add Party..." value={newParty} onChange={(e) => setNewParty(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPresetItem('parties', newParty, setNewParty)} />
                <Button type="button" className="btn-primary" onClick={() => addPresetItem('parties', newParty, setNewParty)}>
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>
              <div className="preset-tags" id="partyPresetTags">
                {(settings?.parties || []).map((item, idx) => (
                  <span key={idx} className="preset-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '9999px', fontSize: '13px' }}>
                    {item}
                    <button type="button" onClick={() => removePresetItem('parties', idx)} style={{ color: '#ef4444', background: 'none', border: 'none', padding: '0', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #cbd5e1' }} />
            {/* Material Presets */}
            <div>
              <h3 style={{ color: 'var(--navy-deep)', marginBottom: '8px' }}>Material Presets</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="text" id="addMaterialInput" className="field-input" placeholder="Add Material..." value={newMaterial} onChange={(e) => setNewMaterial(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPresetItem('materials', newMaterial, setNewMaterial)} />
                <Button type="button" className="btn-primary" onClick={() => addPresetItem('materials', newMaterial, setNewMaterial)}>
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>
              <div className="preset-tags" id="materialPresetTags">
                {(settings?.materials || []).map((item, idx) => (
                  <span key={idx} className="preset-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '9999px', fontSize: '13px' }}>
                    {item}
                    <button type="button" onClick={() => removePresetItem('materials', idx)} style={{ color: '#ef4444', background: 'none', border: 'none', padding: '0', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>×</button>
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
    </div>
  );
};
