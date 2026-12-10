const fs = require("fs");
const path = require("path");
const cssPath = path.join(__dirname, "frontend", "src", "index.css");
let content = fs.readFileSync(cssPath, "utf8");

// Remove old unused lightbox CSS definitions (lines 191-194)
// These are old versions that conflict with the new LightboxModal
// Keep the new ones at lines 1068+ and remove the old ones

// Remove lines 191-194 (old .lightbox-cards .lightbox-grid, .lightbox-card, .lightbox-card-head, .lightbox-card img)
content = content.replace(
  `.lightbox-cards .lightbox-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; margin-top: 12px; }
.lightbox-card { border: 1.5px solid var(--border-soft); border-radius: 10px; overflow: hidden; background: #ffffff; }
.lightbox-card-head { background: var(--navy-mid); color: var(--white); padding: 8px 12px; font-size: 13px; font-weight: 700; }
.lightbox-card img { width: 100%; height: 260px; object-fit: contain; display: block; background: #ffffff; }`,
  ""
);

// Remove lines 301-304 (old .lightbox-grid-modal, .lightbox-card-modal, .lightbox-card-head-modal, .lightbox-card-modal img)
content = content.replace(
  `.lightbox-grid-modal { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; margin-top: 12px; }
.lightbox-card-modal { border: 1.5px solid var(--border-soft); border-radius: 10px; overflow: hidden; background: #ffffff; }
.lightbox-card-head-modal { background: var(--navy-mid); color: var(--white); padding: 8px 12px; font-size: 13px; font-weight: 700; }
.lightbox-card-modal img { width: 100%; height: 260px; object-fit: contain; display: block; background: #ffffff; }`,
  ""
);

// Clean up empty lines
content = content.replace(/\n\n\n+/g, "\n\n");

fs.writeFileSync(cssPath, content, "utf8");
console.log("Cleaned up duplicate lightbox CSS");

// Verify
const newContent = fs.readFileSync(cssPath, "utf8");
if (!newContent.includes(".lightbox-grid-modal")) {
    console.log("Old lightbox CSS removed");
}
if (newContent.includes(".lightbox-overlay")) {
    console.log("New lightbox CSS preserved");
}
