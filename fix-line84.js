const fs = require("fs");
const path = require("path");
const workingPagePath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let content = fs.readFileSync(workingPagePath, "utf8");

console.log("Before fix:");
const lines = content.split("\n");
console.log("Line 84:", lines[83]);
console.log("Line 84 bytes:", Buffer.from(lines[83]).toString("hex"));

// Fix line 84: return \INV-\\; (THREE backslashes total)
content = content.replace(
    "return \\INV-\\;",
    "return `INV-${timestamp}`;"
);

fs.writeFileSync(workingPagePath, content, "utf8");
console.log("Fixed WorkingPage.tsx");

console.log("After fix:");
const newLines = content.split("\n");
console.log("Line 84:", newLines[83]);
