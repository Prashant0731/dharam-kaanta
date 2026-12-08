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
import { getSettings, getEntries, clearAllEntries } from '../services/storage';
import { downloadBackup, restoreBackup, exportEntriesCSV } from '../services/backup';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';

export const BackupPage: FC = () => {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [entriesCount, setEntriesCount] = useState(0);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearConfirm2, setShowClearConfirm2] = useState(false);

  // Load data
  const loadData = () => {
    setSettings(getSettings());
    setEntriesCount(getEntries().length);
  };

  // Initialize
  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const handleDownloadBackup = () => {
    downloadBackup();
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const result = await restoreBackup(file, restoreMode);
    if (result.success) {
      alert(result.message);
      loadData();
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

  const confirmClearStep1 = () => {
    setShowClearConfirm(false);
    setShowClearConfirm2(true);
  };

  const confirmClearStep2 = () => {
    clearAllEntries();
    alert('All data cleared.');
    loadData();
    setShowClearConfirm2(false);
  };

  return (
    <div className="view-section active" id="view-backup">
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">
            <span>??</span>
            <span>Backup & Restore</span>
          </div>
        </div>

        <div className="panel-body">
          {/* Status Card */}
          <div className="bg-slate-50 rounded-lg p-4 border border-border-soft mb-6">
            <h3 className="text-lg font-semibold text-navy-deep mb-3 flex items-center gap-2">
              <Database className="w-5 h-5" />
              Database Status
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <p className="text-2xl font-bold text-navy-deep">{entriesCount}</p>
                <p className="text-sm text-slate-500">Total Entries</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <p className="text-2xl font-bold text-green-600">{settings?.operators.length || 0}</p>
                <p className="text-sm text-slate-500">Operators</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <p className="text-2xl font-bold text-blue-600">{settings?.materials.length || 0}</p>
                <p className="text-sm text-slate-500">Materials</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <p className="text-2xl font-bold text-purple-600">{settings?.parties.length || 0}</p>
                <p className="text-sm text-slate-500">Parties</p>
              </div>
            </div>
          </div>

          {/* Export Section */}
          <div className="bg-slate-50 rounded-lg p-6 border border-border-soft mb-6">
            <h3 className="text-lg font-semibold text-navy-deep mb-4 flex items-center gap-2">
              <Download className="w-5 h-5" />
              Export Data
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
            <p className="text-xs text-slate-500 mt-3">
              JSON backup includes: all weighment entries, company settings, user accounts, and operator lists.
              CSV export includes only weighment entries in spreadsheet format.
            </p>
          </div>

          {/* Import/Restore Section */}
          <div className="bg-slate-50 rounded-lg p-6 border border-border-soft mb-6">
            <h3 className="text-lg font-semibold text-navy-deep mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Restore from Backup
            </h3>
            <p className="text-slate-600 mb-4">Upload a previously downloaded JSON backup file to restore your data.</p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-navy-deep mb-2">Restore Mode</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg cursor-pointer">
                  <input
                    type="radio"
                    name="restoreMode"
                    value="merge"
                    checked={restoreMode === 'merge'}
                    onChange={() => setRestoreMode('merge')}
                    className="text-blue-600"
                  />
                  <div>
                    <p className="font-medium text-navy-deep">Merge (Add New Entries)</p>
                    <p className="text-sm text-slate-500">Keeps existing data, adds only new entries from backup. Safe option.</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg cursor-pointer">
                  <input
                    type="radio"
                    name="restoreMode"
                    value="replace"
                    checked={restoreMode === 'replace'}
                    onChange={() => setRestoreMode('replace')}
                    className="text-blue-600"
                  />
                  <div>
                    <p className="font-medium text-navy-deep">Replace All (Overwrite)</p>
                    <p className="text-sm text-slate-500 text-red-600">Deletes all current data and replaces with backup. Cannot be undone!</p>
                  </div>
                </label>
              </div>
            </div>

            <input
              type="file"
              accept=".json"
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 mb-3"
              onChange={handleRestoreBackup}
            />
            <p className="text-xs text-slate-500">Select a JSON backup file to restore.</p>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 rounded-lg p-6 border border-red-200">
            <h3 className="text-lg font-semibold text-red-700 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Danger Zone
            </h3>
            <p className="text-red-600 mb-4">The following actions are irreversible. Please use with extreme caution.</p>
            
            <div className="flex flex-wrap gap-3">
              <Button 
                variant="danger" 
                onClick={handleClearAllData}
                style={{ background: 'var(--red-delete)' }}
                className="px-6 py-3"
              >
                <Trash2 className="w-5 h-5 mr-2" />
                Clear All Weighment Entries
              </Button>
              
              <Button 
                variant="danger" 
                onClick={() => {
                  if (confirm('This will delete ALL data including settings and users. Are you absolutely sure?')) {
                    localStorage.clear();
                    alert('All data cleared. Page will reload.');
                    window.location.reload();
                  }
                }}
                style={{ background: '#991b1b' }}
                className="px-6 py-3"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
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
        title="Clear All Data (Step 1/2)"
        size="sm"
      >
        <p className="text-slate-600">This will permanently delete ALL saved weighment entries and photos. Continue?</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowClearConfirm(false)}>Cancel</Button>
          <Button 
            variant="danger" 
            style={{ background: 'var(--red-delete)' }}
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
        title="Final Confirmation (Step 2/2)"
        size="sm"
      >
        <p className="text-slate-600">Are you 100% sure? This cannot be undone. All weighment entries and photos will be permanently deleted.</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowClearConfirm2(false)}>Cancel</Button>
          <Button 
            variant="danger" 
            style={{ background: 'var(--red-delete)' }}
            onClick={confirmClearStep2}
          >
            Yes, Delete Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
};
