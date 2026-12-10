const fs = require('fs');
const path = require('path');

// Fix BackupPage.tsx
const backupPagePath = path.join(__dirname, 'frontend', 'src', 'pages', 'BackupPage.tsx');
let backupContent = fs.readFileSync(backupPagePath, 'utf8');

// Fix line 67: a.download = \dharam-kaanta-backup-\.json\;
backupContent = backupContent.replace(
  /a\.download = \\dharam-kaanta-backup-\\.json\\;/,
  "a.download = `dharam-kaanta-backup-${new Date().toISOString().split('T')[0]}.json`;"
);

// Fix line 123: a.download = \entries-export-\.xlsx\;
backupContent = backupContent.replace(
  /a\.download = \\entries-export-\\.xlsx\\;/,
  "a.download = `entries-export-${new Date().toISOString().split('T')[0]}.xlsx`;"
);

fs.writeFileSync(backupPagePath, backupContent, 'utf8');
console.log('Fixed BackupPage.tsx');

// Fix DashboardPage.tsx
const dashboardPagePath = path.join(__dirname, 'frontend', 'src', 'pages', 'DashboardPage.tsx');
let dashboardContent = fs.readFileSync(dashboardPagePath, 'utf8');

// Replace pagination arrows with proper JSX entities or Unicode escapes
dashboardContent = dashboardContent.replace(/««/g, '{"\\u00AB\\u00AB"}');
dashboardContent = dashboardContent.replace(/«/g, '{"\\u00AB"}');
dashboardContent = dashboardContent.replace(/»»/g, '{"\\u00BB\\u00BB"}');
dashboardContent = dashboardContent.replace(/»/g, '{"\\u00BB"}');

fs.writeFileSync(dashboardPagePath, dashboardContent, 'utf8');
console.log('Fixed DashboardPage.tsx');

// Fix SearchPage.tsx
const searchPagePath = path.join(__dirname, 'frontend', 'src', 'pages', 'SearchPage.tsx');
let searchContent = fs.readFileSync(searchPagePath, 'utf8');

searchContent = searchContent.replace(/««/g, '{"\\u00AB\\u00AB"}');
searchContent = searchContent.replace(/«/g, '{"\\u00AB"}');
searchContent = searchContent.replace(/»»/g, '{"\\u00BB\\u00BB"}');
searchContent = searchContent.replace(/»/g, '{"\\u00BB"}');

fs.writeFileSync(searchPagePath, searchContent, 'utf8');
console.log('Fixed SearchPage.tsx');

// Fix WorkingPage.tsx
const workingPagePath = path.join(__dirname, 'frontend', 'src', 'pages', 'WorkingPage.tsx');
let workingContent = fs.readFileSync(workingPagePath, 'utf8');

// Fix various template literal issues
// Line 84: return \INV-\\;
workingContent = workingContent.replace(
  /return \\INV-\\;/,
  "return `INV-${timestamp}`;"
);

// Line 92: inp.placeholder = \Auto (\)\;
workingContent = workingContent.replace(
  /inp\.placeholder = \\Auto \\(\\)\\;/,
  "inp.placeholder = `Auto (${nextInv})`;"
);

// Line 154: alert(editingId ? \Updated \!\ : \Saved \!\);
workingContent = workingContent.replace(
  /alert\(editingId \? \\Updated \\!\\ : \\Saved \\!\\\);/,
  "alert(editingId ? `Updated!` : `Saved!`);"
);

// Line 301: {editingId ? \Editing \\ : 'New Entry'}
workingContent = workingContent.replace(
  /\{editingId \? \\Editing \\\\ : 'New Entry'\}/,
  "{editingId ? `Editing ${formData.invoiceNo}` : 'New Entry'}"
);

// Line 383-384: className={\ net-box\\}
workingContent = workingContent.replace(
  /className=\{\\ net-box\\\\}/,
  "className={`net-box`}"
);

// Line 434: placeholder={\Auto (\)\}
workingContent = workingContent.replace(
  /placeholder=\{\\Auto \\(\\)\\}/,
  "placeholder={`Auto (${newInvoiceNo})`}"
);

fs.writeFileSync(workingPagePath, workingContent, 'utf8');
console.log('Fixed WorkingPage.tsx');

console.log('All files fixed!');
