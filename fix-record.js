const fs = require("fs");
const path = require("path");
const workingPath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let workingContent = fs.readFileSync(workingPath, "utf8");

// Fix record assignments - just call the functions without assigning to record
workingContent = workingContent.replace(
  "record = await entriesApi.update(backendId, entryData);",
  "await entriesApi.update(backendId, entryData);"
);
workingContent = workingContent.replace(
  "record = await entriesApi.create(entryData);",
  "await entriesApi.create(entryData);"
);

fs.writeFileSync(workingPath, workingContent, "utf8");
console.log("Fixed WorkingPage.tsx record usage");

// Verify
let newContent = fs.readFileSync(workingPath, "utf8");
let lines = newContent.split("\n");
for (let i = 128; i <= 155; i++) {
    console.log("Line " + (i+1) + ":", lines[i]);
}
