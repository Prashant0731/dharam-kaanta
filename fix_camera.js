const fs = require('fs');
const file = 'frontend/src/components/CameraModal.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix 1: Main capture button disabled state - add !videoReady
content = content.replace(
  'disabled={isLoading || !stream}',
  'disabled={isLoading || !stream || !videoReady}'
);

// Fix 2: Loading message ternary logic
content = content.replace(
  "{isLoading ? 'Starting camera...' : 'Preparing camera...'}",
  "{isLoading ? 'Starting camera...' : !videoReady ? 'Preparing camera...' : 'Camera not available'}"
);

fs.writeFileSync(file, content);
console.log('CameraModal.tsx fixed successfully');
