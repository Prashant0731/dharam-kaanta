const fs = require('fs');
const file = 'frontend/src/pages/DashboardPage.tsx';
let content = fs.readFileSync(file, 'utf8');

const searchStr =   const handleEdit = useCallback((entry: Entry) => {
    // Dispatch edit event for WorkingPage to pick up
    window.dispatchEvent(new CustomEvent('dharam-kaanta-edit-entry', { detail: entry }));
    // Navigate to working page
    window.dispatchEvent(new CustomEvent('dharam-kaanta-navigate', { detail: 'working' }));
  }, []);;

const replaceStr =   const handleEdit = useCallback((entry: Entry) => {
    // Store edit data in localStorage for WorkingPage to read on mount
    // (WorkingPage might not be mounted yet when this event is dispatched)
    localStorage.setItem('dharam_kaanta_pending_edit', JSON.stringify(entry));
    // Dispatch edit event for WorkingPage to pick up (if already mounted)
    window.dispatchEvent(new CustomEvent('dharam-kaanta-edit-entry', { detail: entry }));
    // Navigate to working page
    window.dispatchEvent(new CustomEvent('dharam-kaanta-navigate', { detail: 'working' }));
  }, []);;

if (content.includes(searchStr)) {
  content = content.replace(searchStr, replaceStr);
  fs.writeFileSync(file, content);
  console.log('DashboardPage.tsx fixed for edit flow');
} else {
  console.log('Search string not found');
  const idx = content.indexOf('handleEdit = useCallback');
  if (idx >= 0) {
    console.log('Found at index:', idx);
    console.log(content.substring(idx, idx + 200));
  }
}
