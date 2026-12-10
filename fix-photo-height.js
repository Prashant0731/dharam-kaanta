const fs = require("fs");
const path = require("path");
const photoCardPath = path.join(__dirname, "frontend", "src", "components", "PhotoCard.tsx");
let content = fs.readFileSync(photoCardPath, "utf8");

// Reduce photo preview height from h-32 (128px) to h-28 (112px) or h-24 (96px)
// This will make the Camera/Gallery action buttons more visible
content = content.replace(
  "className='relative h-32 bg-slate-50 flex items-center justify-center overflow-hidden p-1'",
  "className='relative h-28 bg-slate-50 flex items-center justify-center overflow-hidden p-1'"
);

fs.writeFileSync(photoCardPath, content, "utf8");
console.log("Fixed PhotoCard preview height");

// Verify
const newContent = fs.readFileSync(photoCardPath, "utf8");
if (newContent.includes("h-28")) {
    console.log("PhotoCard height fix confirmed");
}
