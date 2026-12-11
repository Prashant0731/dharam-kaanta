const fs = require("fs");
let content = fs.readFileSync("CameraModal.tsx", "utf8");
content = content.replace(
  /isLoading \? 'Starting camera\.\.\.' : !videoReady \? 'Preparing camera\.\.\.' : 'Camera not available'/,
  "isLoading ? 'Starting camera...' : !stream ? 'Camera access denied...' : !videoReady ? 'Preparing camera stream...' : 'Camera not available'"
);
fs.writeFileSync("CameraModal.tsx", content);
console.log("Done");
