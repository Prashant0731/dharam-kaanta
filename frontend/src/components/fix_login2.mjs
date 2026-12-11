import fs from 'fs';
let c = fs.readFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/components/LoginPage.tsx', 'utf8');
c = c.replace('style={{ padding: \"6px 10px\", fontSize: \"12px\" }}', 'style={{ padding: \"4px 8px\", fontSize: \"11px\", minHeight: \"36px\" }}');
fs.writeFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/components/LoginPage.tsx', c);
console.log('Done');
