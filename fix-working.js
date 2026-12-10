const fs = require("fs");
const path = require("path");
const workingPagePath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let content = fs.readFileSync(workingPagePath, "utf8");

console.log("Before fix:");
const lines = content.split("\n");
console.log("Line 84:", lines[83]);
console.log("Line 92:", lines[91]);
console.log("Line 433:", lines[432]);

// The file contains literal backslashes (0x5c)
// We need to match the exact strings in the file

// Fix line 84: return \INV-\\; (literal backslashes)
content = content.replace(
    "return \\INV-\\;",
    "return `INV-${timestamp}`;"
);

// Fix line 92: inp.placeholder = \Auto (\)\;
content = content.replace(
    "inp.placeholder = \\Auto (\\)\\;",
    "inp.placeholder = `Auto (${nextInv})`;"
);

// Fix line 433: placeholder={\Auto (\)\}
content = content.replace(
    "placeholder={\\Auto (\\)\\}",
    "placeholder={`Auto (${newInvoiceNo})`}"
);

fs.writeFileSync(workingPagePath, content, "utf8");
console.log("Fixed WorkingPage.tsx");

console.log("After fix:");
const newLines = content.split("\n");
console.log("Line 84:", newLines[83]);
console.log("Line 92:", newLines[91]);
console.log("Line 433:", newLines[432]);
