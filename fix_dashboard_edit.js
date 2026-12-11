const fs = require('fs');
const file = 'frontend/src/pages/WorkingPage.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix: Add localStorage-based edit data handling for when WorkingPage is not mounted yet
// Find the existing useEffect for handleEditEvent and add localStorage reading before it

const searchStr =   // Handle edit entry from dashboard
  useEffect(() => {
    const handleEditEvent = (e: CustomEvent) => {
      const entry = e.detail as Entry;
      if (entry) {
        setEditingId(entry.id);
        setFormData({
          date: entry.date,
          time: entry.time,
          vehicleNo: entry.vehicleNo || '',
          partyName: entry.partyName || '',
          gross: String(entry.gross ?? ''),
          tare: String(entry.tare ?? ''),
          material: entry.material || '',
          remark: entry.remark === '-' ? '' : entry.remark || '',
          invoiceNo: entry.invoiceNo || '',
          entryExit: entry.entryExit || 'Entry',
          operator: entry.operator || '',
          photos: entry.photos || { vehicle: '', gross: '', tare: '' },
        });
        setPhotos(entry.photos || { vehicle: '', gross: '', tare: '' });
        updateInvoiceBadge();
      }
    };
    window.addEventListener('dharam-kaanta-edit-entry', handleEditEvent as EventListener);
    return () =>
      window.removeEventListener('dharam-kaanta-edit-entry', handleEditEvent as EventListener);
  }, [updateInvoiceBadge]);;

const replaceStr =   // Handle edit entry from dashboard - also check localStorage for pending edit data
  useEffect(() => {
    // Check for pending edit data in localStorage (set by DashboardPage before navigation)
    const pendingEdit = localStorage.getItem('dharam_kaanta_pending_edit');
    if (pendingEdit) {
      try {
        const entry = JSON.parse(pendingEdit);
        // Clear the pending edit data
        localStorage.removeItem('dharam_kaanta_pending_edit');
        // Populate form with entry data
        setEditingId(entry.id);
        setFormData({
          date: entry.date,
          time: entry.time,
          vehicleNo: entry.vehicleNo || '',
          partyName: entry.partyName || '',
          gross: String(entry.gross ?? ''),
          tare: String(entry.tare ?? ''),
          material: entry.material || '',
          remark: entry.remark === '-' ? '' : entry.remark || '',
          invoiceNo: entry.invoiceNo || '',
          entryExit: entry.entryExit || 'Entry',
          operator: entry.operator || '',
          photos: entry.photos || { vehicle: '', gross: '', tare: '' },
        });
        setPhotos(entry.photos || { vehicle: '', gross: '', tare: '' });
        updateInvoiceBadge();
      } catch (err) {
        console.error('Failed to parse pending edit data:', err);
      }
    }

    const handleEditEvent = (e: CustomEvent) => {
      const entry = e.detail;
      if (entry) {
        setEditingId(entry.id);
        setFormData({
          date: entry.date,
          time: entry.time,
          vehicleNo: entry.vehicleNo || '',
          partyName: entry.partyName || '',
          gross: String(entry.gross ?? ''),
          tare: String(entry.tare ?? ''),
          material: entry.material || '',
          remark: entry.remark === '-' ? '' : entry.remark || '',
          invoiceNo: entry.invoiceNo || '',
          entryExit: entry.entryExit || 'Entry',
          operator: entry.operator || '',
          photos: entry.photos || { vehicle: '', gross: '', tare: '' },
        });
        setPhotos(entry.photos || { vehicle: '', gross: '', tare: '' });
        updateInvoiceBadge();
      }
    };
    window.addEventListener('dharam-kaanta-edit-entry', handleEditEvent as EventListener);
    return () =>
      window.removeEventListener('dharam-kaanta-edit-entry', handleEditEvent as EventListener);
  }, [updateInvoiceBadge]);;

if (content.includes(searchStr)) {
  content = content.replace(searchStr, replaceStr);
  fs.writeFileSync(file, content);
  console.log('WorkingPage.tsx fixed for edit flow');
} else {
  console.log('Search string not found, checking content...');
  // Try to find the useEffect
  const idx = content.indexOf('Handle edit entry from dashboard');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log(content.substring(idx, idx + 200));
  }
}
