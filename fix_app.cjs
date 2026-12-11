const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "frontend", "src", "App.tsx");
let content = fs.readFileSync(filePath, "utf8");

// Fix the welcome message to extract just the name without role in parentheses
content = content.replace(
  "showToast('Welcome, ' + user.name, 'success');",
  "showToast('Welcome, ' + (user.name.split(\" (\")[0] || user.name), 'success');"
);

fs.writeFileSync(filePath, content);
console.log("Fixed App.tsx - welcome message extracts clean name");