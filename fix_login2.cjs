const fs = require('fs');
const file = 'frontend/src/components/LoginPage.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix 1: Make logo and title in single line (handle split lines)
content = content.replace(
  /<h1 className=" login-title\ style=\{\{ whiteSpace: \nowrap\, fontSize: \16px\ \}\}>Dharam Kaanta - Weighbridge\s+Management System<\/h1>/,
 '<h1 className=\login-title\ style={{ whiteSpace: \nowrap\, fontSize: \16px\, display: \inline-flex\, alignItems: \center\, marginLeft: \10px\ }}>Dharam Kaanta - Weighbridge Management System</h1>'
);

// Fix 2: Reduce Unlock System button size
content = content.replace(
 /style=\{\{ padding: \6px 10px\, fontSize: \12px\ \}\}/,
 'style={{ padding: \4px 8px\, fontSize: \11px\, minHeight: \36px\ }}'
);

// Fix 3: Reduce APK download button size
content = content.replace(
 /padding: \6px 10px\,\s+fontSize: \11px\/,
 'padding: \4px 8px\,\n fontSize: \10px\'
);

fs.writeFileSync(file, content);
console.log('LoginPage.tsx updated successfully');
