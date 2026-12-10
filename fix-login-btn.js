const fs = require("fs");
const path = require("path");
const cssPath = path.join(__dirname, "frontend", "src", "index.css");
let content = fs.readFileSync(cssPath, "utf8");

// Fix login button size - reduce padding and font-size
content = content.replace(
  `.login-btn {
  width: 100%;
  background: linear-gradient(135deg, var(--btn-blue) 0%, var(--btn-blue-hover) 100%);
  color: var(--white);
  border: none;
  padding: 12px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 14px rgba(13, 110, 253, 0.3);
}`,
  `.login-btn {
  width: 100%;
  background: linear-gradient(135deg, var(--btn-blue) 0%, var(--btn-blue-hover) 100%);
  color: var(--white);
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 3px 10px rgba(13, 110, 253, 0.3);
}`
);

fs.writeFileSync(cssPath, content, "utf8");
console.log("Fixed login button size");

// Verify
const newContent = fs.readFileSync(cssPath, "utf8");
if (newContent.includes("padding: 8px 12px")) {
    console.log("Login button size fix confirmed");
} else {
    console.log("Login button size fix NOT applied - checking current value");
    const lines = newContent.split("\n");
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(".login-btn")) {
            console.log("Line " + (i+1) + ":", lines[i]);
            console.log("Line " + (i+2) + ":", lines[i+1]);
            console.log("Line " + (i+3) + ":", lines[i+2]);
            console.log("Line " + (i+4) + ":", lines[i+3]);
            break;
        }
    }
}
