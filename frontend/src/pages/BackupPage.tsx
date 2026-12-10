import { FC, useState, useEffect } from 'react';
import { 
  Download, 
  Upload, 
  Database, 
  FileText, 
  Trash2, 
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { Settings } from '../types';
import { entriesApi, settingsApi, usersApi } from '../services/api';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';

export const BackupPage: FC = () => {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [entriesCount, setEntriesCount] = useState(0);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearConfirm2, setShowClearConfirm2] = useState(false);

  // Load data from API
  const loadData = async () => {
    try {
      const [settingsData, entriesData] = await Promise.all([
        settingsApi.get(),
        entriesApi.getAll({ limit: 10000 }),
      ]);
      setSettings(settingsData);
      setEntriesCount(entriesData.length);
    } catch (err) {
      console.error('Failed to load data:', err);
      alert('Failed to load data: ' + (err as Error).message);
    }
  };

  useEffect(() => {
    loadData();

    // Listen for storage changes (for settings updates from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dharam_kaanta_settings' && e.newValue) {
        try {
          const newSettings = JSON.parse(e.newValue);
          setSettings(newSettings);
        } catch {
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleDownloadBackup = async () => {
    try {
      const [entries, users, settings] = await Promise.all([
        entriesApi.getAll({ limit: 10000 }),
        usersApi.getAll(),
        settingsApi.get(),
      ]);
      const backup = { entries, users, settings, timestamp: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dharam-kaanta-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Backup failed: ' + (err as Error).message);
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Read and parse the JSON file
    const text = await file.text();
    const backup = JSON.parse(text);
    
    // Restore entries
    if (backup.entries && backup.entries.length > 0) {
      await entriesApi.bulkCreate(backup.entries.map((e: any) => ({
        date: e.date,
        time: e.time,
        vehicleNo: e.vehicleNo,
        partyName: e.partyName,
        gross: e.gross,
        tare: e.tare,
        net: e.net,
        material: e.material,
        remark: e.remark,
        invoiceNo: e.invoiceNo,
        entryExit: e.entryExit,
        photos: e.photos,
        operator: e.operator,
      })));
    }
    // Restore users
    if (backup.users && backup.users.length > 0) {
      for (const user of backup.users) {
        await usersApi.create(user);
      }
    }
    // Restore settings
    if (backup.settings) {
      await settingsApi.update(backup.settings);
    }
    
    alert('Backup restored successfully!');
    loadData();
    e.target.value = '';
  };

  const handleExportCSV = async () => {
    try {
      const blob = await entriesApi.export('excel', {});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `entries-export-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export failed: ' + (err as Error).message);
    }
  };

  const handleClearAllData = () => {
    setShowClearConfirm(true);
  };

  const confirmClearStep1 = () => {
    setShowClearConfirm(false);
    setShowClearConfirm2(true);
  };

  const confirmClearStep2 = async () => {
    try {
      // Delete all entries using API
      const allEntries = await entriesApi.getAll({ limit: 10000 });
      for (const entry of allEntries) {
        if (entry.invoiceNo) {
          await entriesApi.delete(entry.invoiceNo);
        }
      }
      alert('All data cleared.');
      loadData();
    } catch (err) {
      alert('Error clearing data: ' + (err as Error).message);
    }
    setShowClearConfirm2(false);
  };

  return (
    <div className='view-section active' id='view-backup'>
      <div className='panel-card'>
        <div className='panel-header'>
          <div className='panel-title'>
            <Database className='icon' />
            <span>Backup & Restore</span>
          </div>
        </div>

        <div className='panel-body'>
          {/* Status Card */}
          <div className='status-card'>
            <h3 className='status-title'>
              <Database className='icon' />
              Database Status
            </h3>
            <div className='stats-grid'>
              <div className='stat-card'>
                <p className='stat-value'>{entriesCount}</p>
                <p className='stat-label'>Total Entries</p>
              </div>
              <div className='stat-card'>
                <p className='stat-value stat-operators'>{settings?.operators.length || 0}</p>
                <p className='stat-label'>Operators</p>
              </div>
              <div className='stat-card'>
                <p className='stat-value stat-materials'>{settings?.materials.length || 0}</p>
                <p className='stat-label'>Materials</p>
              </div>
              <div className='stat-card'>
                <p className='stat-value stat-parties'>{settings?.parties.length || 0}</p>
                <p className='stat-label'>Parties</p>
              </div>
            </div>
          </div>

          {/* Export Section */}
          <div className='section-card'>
            <h3 className='section-title'>
              <Download className='icon' />
              Export Data
            </h3>
            <p className='section-desc'>Download a complete backup of all data including entries, settings, and users.</p>
            <div className='button-group'>
              <Button onClick={handleDownloadBackup} className='btn-primary-custom'>
                <Download className='icon-sm' />
                Download Full JSON Backup
              </Button>
              <Button variant='subtle' onClick={handleExportCSV} className='btn-subtle-custom'>
                <FileText className='icon-sm' />
                Export Entries as CSV
              </Button>
            </div>
            <p className='section-note'>
              JSON backup includes: all weighment entries, company settings, user accounts, and operator lists.
              CSV export includes only weighment entries in spreadsheet format.
            </p>
          </div>

          {/* Import/Restore Section */}
          <div className='section-card'>
            <h3 className='section-title'>
              <Upload className='icon' />
              Restore from Backup
            </h3>
            <p className='section-desc'>Upload a previously downloaded JSON backup file to restore your data.</p>
            
            <div className='restore-mode'>
              <label className='radio-label'>Restore Mode</label>
              <div className='radio-options'>
                <label className='radio-option'>
                  <input
                    type='radio'
                    name='restoreMode'
                    value='merge'
                    checked={restoreMode === 'merge'}
                    onChange={() => setRestoreMode('merge')}
                  />
                  <div>
                    <p className='radio-title'>Merge (Add New Entries)</p>
                    <p className='radio-desc'>Keeps existing data, adds only new entries from backup. Safe option.</p>
                  </div>
                </label>
                <label className='radio-option'>
                  <input
                    type='radio'
                    name='restoreMode'
                    value='replace'
                    checked={restoreMode === 'replace'}
                    onChange={() => setRestoreMode('replace')}
                  />
                  <div>
                    <p className='radio-title'>Replace All (Overwrite)</p>
                    <p className='radio-desc radio-warning'>Deletes all current data and replaces with backup. Cannot be undone!</p>
                  </div>
                </label>
              </div>
            </div>

            <input
              type='file'
              accept='.json'
              className='file-input'
              onChange={handleRestoreBackup}
            />
            <p className='file-hint'>Select a JSON backup file to restore.</p>
          </div>

          {/* Danger Zone */}
          <div className='danger-zone'>
            <h3 className='danger-title'>
              <AlertTriangle className='icon' />
              Danger Zone
            </h3>
            <p className='danger-desc'>The following actions are irreversible. Please use with extreme caution.</p>
            
            <div className='button-group'>
              <Button 
                variant='danger' 
                onClick={handleClearAllData}
                className='btn-danger-custom'
              >
                <Trash2 className='icon-sm' />
                Clear All Weighment Entries
              </Button>
              
              <Button 
                variant='danger' 
                onClick={() => {
                  if (confirm('This will delete ALL data including settings and users. Are you absolutely sure?')) {
                    localStorage.clear();
                    alert('All data cleared. Page will reload.');
                    window.location.reload();
                  }
                }}
                className='btn-factory-custom'
              >
                <RotateCcw className='icon-sm' />
                Factory Reset (Clear Everything)
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Clear All Entries Confirm Modal - Step 1 */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title='Clear All Data (Step 1/2)'
        size='sm'
      >
        <p className='modal-text'>This will permanently delete ALL saved weighment entries and photos. Continue?</p>
        <div className='modal-actions'>
          <Button variant='subtle' onClick={() => setShowClearConfirm(false)}>Cancel</Button>
          <Button 
            variant='danger' 
            onClick={confirmClearStep1}
          >
            Continue
          </Button>
        </div>
      </Modal>

      {/* Clear All Entries Confirm Modal - Step 2 */}
      <Modal
        isOpen={showClearConfirm2}
        onClose={() => setShowClearConfirm2(false)}
        title='Final Confirmation (Step 2/2)'
        size='sm'
      >
        <p className='modal-text'>Are you 100% sure? This cannot be undone. All weighment entries and photos will be permanently deleted.</p>
        <div className='modal-actions'>
          <Button variant='subtle' onClick={() => setShowClearConfirm2(false)}>Cancel</Button>
          <Button 
            variant='danger' 
            onClick={confirmClearStep2}
          >
            Yes, Delete Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default BackupPage;
