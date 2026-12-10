const fs = require("fs");
const path = require("path");
const topbarPath = path.join(__dirname, "frontend", "src", "components", "Topbar.tsx");
let content = fs.readFileSync(topbarPath, "utf8");

// Fix the displayName to show logged-in user name when appropriate
// Currently it always shows activeOperator. For admin users, show their name if they are the one creating entries.
content = content.replace(
  `  // Always display the activeOperator (selected from dropdown), not the logged-in user's name
  // The activeOperator is the operator currently selected for creating entries
  const displayName = activeOperator;`,
  `  // Display the active operator for creating entries
  // For admin users, show their name when no specific operator is selected (default "Operator 1")
  // For operators/viewers, always show the activeOperator
  const isDefaultOperator = activeOperator === "Operator 1";
  const displayName = (loggedInUser?.role === "admin" && isDefaultOperator) 
    ? (loggedInUser.name || activeOperator) 
    : activeOperator;`
);

fs.writeFileSync(topbarPath, content, "utf8");
console.log("Fixed Topbar displayName for admin users");

// Verify
const newContent = fs.readFileSync(topbarPath, "utf8");
if (newContent.includes("isDefaultOperator")) {
    console.log("Topbar fix confirmed");
}
