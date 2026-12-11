const fs = require('fs');
const file = 'frontend/src/components/LoginPage.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix 1: Make logo and title in single line
const oldTitle = '<h1 className=" login-title\ style={{ whiteSpace: \nowrap\, fontSize: \16px\ }}>Dharam Kaanta - Weighbridge Management System</h1>';
const newTitle = '<h1 className=\login-title\ style={{ whiteSpace: \nowrap\, fontSize: \16px\, display: \inline-flex\, alignItems: \center\, marginLeft: \10px\ }}>Dharam Kaanta - Weighbridge Management System</h1>';
content = content.replace(oldTitle, newTitle);

// Fix 2: Reduce Unlock System button size
const oldBtnStyle = 'style={{ padding: \6px 10px\, fontSize: \12px\ }}';
const newBtnStyle = 'style={{ padding: \4px 8px\, fontSize: \11px\, minHeight: \36px\ }}';
content = content.replace(oldBtnStyle, newBtnStyle);

// Fix 3: Reduce APK download button size
const oldApkPadding = 'padding: \6px 10px\,\n fontSize: \11px\,';
const newApkPadding = 'padding: \4px 8px\,\n fontSize: \10px\,';
content = content.replace(oldApkPadding, newApkPadding);

fs.writeFileSync(file, content);
console.log('LoginPage.tsx updated successfully');
