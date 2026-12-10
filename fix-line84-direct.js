const fs = require("fs");
const path = require("path");
const workingPagePath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let content = fs.readFileSync(workingPagePath, "utf8");
let lines = content.split("\n");

console.log("Before fix line 84:", lines[83]);

// Directly replace line 84 (index 83)
lines[83] = "    return `INV-${timestamp}`;";

content = lines.join("\n");
fs.writeFileSync(workingPagePath, content, "utf8");
console.log("Fixed line 84 directly");

console.log("After fix line 84:", lines[83]);
