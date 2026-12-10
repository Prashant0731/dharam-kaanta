const fs = require("fs");
const path = require("path");

// Fix Topbar.tsx - remove loggedInUser from destructuring
const topbarPath = path.join(__dirname, "frontend", "src", "components", "Topbar.tsx");
let topbarContent = fs.readFileSync(topbarPath, "utf8");
topbarContent = topbarContent.replace(
  "onOpenSettings, onOpenUsers, operators, settings, loggedInUser })",
  "onOpenSettings, onOpenUsers, operators, settings })"
);
fs.writeFileSync(topbarPath, topbarContent, "utf8");
console.log("Fixed Topbar.tsx");

// Fix DashboardPage.tsx - remove ChevronLeft, ChevronRight imports
const dashboardPath = path.join(__dirname, "frontend", "src", "pages", "DashboardPage.tsx");
let dashboardContent = fs.readFileSync(dashboardPath, "utf8");
dashboardContent = dashboardContent.replace(
  `import {
  Search,
  Edit2,
  Printer,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';`,
`import {
  Search,
  Edit2,
  Printer,
  Trash2,
} from 'lucide-react';`
);
fs.writeFileSync(dashboardPath, dashboardContent, "utf8");
console.log("Fixed DashboardPage.tsx imports");

// Fix SearchPage.tsx - remove ChevronLeft, ChevronRight imports
const searchPath = path.join(__dirname, "frontend", "src", "pages", "SearchPage.tsx");
let searchContent = fs.readFileSync(searchPath, "utf8");
searchContent = searchContent.replace(
`import { 
  Edit2,
  Printer,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';`,
`import { 
  Edit2,
  Printer,
  Trash2,
  Search,
} from 'lucide-react';`
);
fs.writeFileSync(searchPath, searchContent, "utf8");
console.log("Fixed SearchPage.tsx imports");

// Fix WorkingPage.tsx - remove unused record variable
const workingPath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let workingContent = fs.readFileSync(workingPath, "utf8");
workingContent = workingContent.replace(
  "let record: Entry;\n      if (editingId)",
  "if (editingId)"
);
fs.writeFileSync(workingPath, workingContent, "utf8");
console.log("Fixed WorkingPage.tsx unused record");

console.log("All unused variable/import fixes done!");
