const fs = require("fs");
const path = require("path");
const topbarPath = path.join(__dirname, "frontend", "src", "components", "Topbar.tsx");
let content = fs.readFileSync(topbarPath, "utf8");

// Add loggedInUser back to destructuring
content = content.replace(
  "export const Topbar: FC<TopbarProps> = ({ activeOperator, onOperatorChange, onLogout, onOpenSettings, onOpenUsers, operators, settings }) => {",
  "export const Topbar: FC<TopbarProps> = ({ activeOperator, onOperatorChange, onLogout, onOpenSettings, onOpenUsers, operators, settings, loggedInUser }) => {"
);

fs.writeFileSync(topbarPath, content, "utf8");
console.log("Added loggedInUser back to Topbar destructuring");

// Verify
const newContent = fs.readFileSync(topbarPath, "utf8");
if (newContent.includes("loggedInUser") && newContent.includes("destructuring")) {
    console.log("Fix confirmed");
} else {
    console.log("Checking...");
    const lines = newContent.split("\n");
    for (let i = 25; i < 40; i++) {
        console.log("Line " + (i+1) + ":", lines[i]);
    }
}
