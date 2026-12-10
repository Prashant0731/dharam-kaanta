const fs = require("fs");
const path = require("path");

// Fix DashboardPage.tsx - line 252 and 270 issues
const dashboardPagePath = path.join(__dirname, "frontend", "src", "pages", "DashboardPage.tsx");
let dashboardContent = fs.readFileSync(dashboardPagePath, "utf8");

// Fix line 252: label=\"Today\'s Total Vehicle\" -> label="Today\'s Total Vehicle"
dashboardContent = dashboardContent.replace(
  /label=\\?"Today\'s Total Vehicle\\?"/,
  "label=\"Today\'s Total Vehicle\""
);

// Also fix any other escaped quotes in labels
dashboardContent = dashboardContent.replace(/label=\\?"([^"]+)\\?"/g, "label=\"$1\"");

fs.writeFileSync(dashboardPagePath, dashboardContent, "utf8");
console.log("Fixed DashboardPage.tsx quotes");

// Fix WorkingPage.tsx - all template literal issues
const workingPagePath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let workingContent = fs.readFileSync(workingPagePath, "utf8");

// Fix line 84: return \INV-\\;
workingContent = workingContent.replace(
  /return \\INV-\\;/,
  "return `INV-${timestamp}`;"
);

// Fix line 92: inp.placeholder = \Auto (\)\;
workingContent = workingContent.replace(
  /inp\.placeholder = \\Auto \\(\\)\\;/,
  "inp.placeholder = `Auto (${nextInv})`;"
);

// Fix lines 383-384: className={\ and et-box\\}
workingContent = workingContent.replace(
  /className=\{\\\n\s*et-box\\\\}/,
  "className=\"net-box\""
);

// Also fix if it's on one line
workingContent = workingContent.replace(
  /className=\{\\s*et-box\\\\}/,
  "className=\"net-box\""
);

// Fix line 434: placeholder={\Auto (\)\}
workingContent = workingContent.replace(
  /placeholder=\{\\Auto \\(\\)\\}/,
  "placeholder={`Auto (${newInvoiceNo})`}"
);

fs.writeFileSync(workingPagePath, workingContent, "utf8");
console.log("Fixed WorkingPage.tsx");

console.log("All files fixed!");
