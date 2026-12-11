const fs = require('fs');
let c = fs.readFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/components/LoginPage.tsx', 'utf8');
c = c.replace('className="login-title" style={{ whiteSpace: "nowrap", fontSize: "16px" }}', 'className="login-title" style={{ display: "inline-flex", alignItems: "center", marginLeft: "10px", whiteSpace: "nowrap", fontSize: "16px" }}');
c = c.replace('className="login-btn" style={{ padding: "6px 10px", fontSize: "12px" }}', 'className="login-btn" style={{ padding: "4px 8px", fontSize: "11px", minHeight: "36px" }}');
c = c.replace('gap: "4px",\n                    padding: "6px 10px",\n                    fontSize: "11px"', 'gap: "3px",\n                    padding: "4px 8px",\n                    fontSize: "10px"');
fs.writeFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/components/LoginPage.tsx', c);
console.log('Done');
