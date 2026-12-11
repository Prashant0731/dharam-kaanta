const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "frontend", "src", "components", "LoginPage.tsx");
let content = fs.readFileSync(filePath, "utf8");

content = content.replace(
  'style={{ fontSize: "14px", minHeight: "32px" }}',
  'style={{ fontSize: "12px", minHeight: "28px" }}'
);

content = content.replace(
  'style={{ fontSize: "14px", minHeight: "32px", gridColumn: "span 2" }}',
  'style={{ fontSize: "12px", minHeight: "28px", gridColumn: "span 2" }}'
);

content = content.replace(
  'style={{ fontSize: "14px", minHeight: "32px", gridColumn: "span 1" }}',
  'style={{ fontSize: "12px", minHeight: "28px", gridColumn: "span 1" }}'
);

content = content.replace(
  'style={{ padding: "8px 12px", fontSize: "13px" }}',
  'style={{ padding: "6px 10px", fontSize: "12px" }}'
);

content = content.replace(
  'style={{ marginBottom: "16px" }}>',
  'style={{ marginBottom: "12px" }}>'
);

content = content.replace(
  'style={{ gap: "4px", marginBottom: "10px" }}>',
  'style={{ gap: "3px", marginBottom: "8px" }}>'
);

fs.writeFileSync(filePath, content);
console.log("Fixed LoginPage.tsx - made PIN keypad more compact");