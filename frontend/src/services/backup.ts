import { exportAllData, importAllData } from './storage';

// Download JSON backup
export function downloadBackup(): void {
  const data = exportAllData();
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  link.download = 'Weighbridge_Backup_' + dateStr + '.json';
  link.href = url;
  link.click();
  
  URL.revokeObjectURL(url);
}

interface RestoreResult {
  success: boolean;
  message: string;
}

// Restore from JSON file
export function restoreBackup(file: File, mode: 'merge' | 'replace'): Promise<RestoreResult> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonStr = e.target?.result as string;
        const data = JSON.parse(jsonStr);
        
        if (!data.entries || !Array.isArray(data.entries)) {
          resolve({ success: false, message: 'Invalid backup file: missing entries array' });
          return;
        }
        
        if (!data.settings || typeof data.settings !== 'object') {
          resolve({ success: false, message: 'Invalid backup file: missing settings' });
          return;
        }
        
        if (!data.users || !Array.isArray(data.users)) {
          resolve({ success: false, message: 'Invalid backup file: missing users array' });
          return;
        }
        
        importAllData(data, mode);
        resolve({ success: true, message: mode === 'replace' ? 'Backup restored successfully!' : 'Backup merged successfully!' });
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        resolve({ success: false, message: 'Invalid JSON file: ' + errorMessage });
      }
    };
    reader.onerror = () => {
      resolve({ success: false, message: 'Failed to read file' });
    };
    reader.readAsText(file);
  });
}

// Export entries to CSV
export function exportEntriesCSV(): void {
  const { entries } = exportAllData();
  
  if (entries.length === 0) {
    alert('No entries to export');
    return;
  }
  
  const headers = [
    'Invoice No.', 'Date', 'Time', 'Vehicle No.', 'Party Name', 'Material',
    'Gross (KG)', 'Tare (KG)', 'Net (KG)', 'Entry/Exit', 'Remark', 'Operator'
  ];
  
  const rows = entries.map(entry => [
    entry.invoiceNo,
    entry.date,
    entry.time,
    entry.vehicleNo,
    entry.partyName || '',
    entry.material || '',
    entry.gross.toString(),
    entry.tare.toString(),
    entry.net.toString(),
    entry.entryExit,
    entry.remark || '',
    entry.operator || '',
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => '"' + cell.replace(/"/g, '""') + '"').join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  link.download = 'Entries_Export_' + dateStr + '.csv';
  link.href = url;
  link.click();
  
  URL.revokeObjectURL(url);
}
