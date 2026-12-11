const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "frontend", "src", "components", "LoginPage.tsx");
let content = fs.readFileSync(filePath, "utf8");

// Fix APK button section - make it more compact
content = content.replace(
  'style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid var(--border-color)" }}>',
  'style={{ marginTop: "12px", paddingTop: "8px", borderTop: "1px solid var(--border-color)" }}>'
);

content = content.replace(
  'style={{ display: "flex", flexDirection: "column", gap: "6px" }}>',
  'style={{ display: "flex", flexDirection: "column", gap: "4px" }}>'
);

content = content.replace(
  'style={{\n                    display: "inline-flex",\n                    alignItems: "center",\n                    justifyContent: "center",\n                    gap: "6px",\n                    padding: "8px 12px",\n                    fontSize: "13px",\n                    textDecoration: "none",\n                    color: "white",\n                    backgroundColor: "var(--primary-color)",\n                    borderRadius: "8px",\n                    transition: "opacity 0.2s"\n                  }}',
  'style={{\n                    display: "inline-flex",\n                    alignItems: "center",\n                    justifyContent: "center",\n                    gap: "4px",\n                    padding: "6px 10px",\n                    fontSize: "11px",\n                    textDecoration: "none",\n                    color: "white",\n                    backgroundColor: "var(--primary-color)",\n                    borderRadius: "6px",\n                    transition: "opacity 0.2s"\n                  }}'
);

content = content.replace(
  'style={{ fontSize: "11px", color: "var(--text-muted)", textAlign: "center", margin: 0 }}>',
  'style={{ fontSize: "10px", color: "var(--text-muted)", textAlign: "center", margin: 0 }}>'
);

fs.writeFileSync(filePath, content);
console.log("Fixed LoginPage.tsx - APK section more compact");