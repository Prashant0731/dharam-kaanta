const fs = require('fs');
const file = 'frontend/src/index.css';
let content = fs.readFileSync(file, 'utf8');

// Fix 1: Reduce login-title font size to fit in one line
content = content.replace(
  'font-size: 28px;',
  'font-size: 20px;'
);

// Fix 2: Reduce role-tab padding
content = content.replace(
  'padding: 14px 8px;',
  'padding: 10px 6px;'
);

// Fix 3: Reduce pin-display dot size
content = content.replace(
  'width: 36px;\n    height: 36px;',
  'width: 28px;\n    height: 28px;'
);

// Fix 4: Reduce pin-display font size
content = content.replace(
  'font-size: 24px;',
  'font-size: 18px;'
);

// Fix 5: Reduce pin-keypad gap
content = content.replace(
  'gap: 6px;',
  'gap: 4px;'
);

// Fix 6: Reduce pin-key font size
content = content.replace(
  'font-size: 22px;',
  'font-size: 18px;'
);

// Fix 7: Reduce login-card padding
content = content.replace(
  'padding: 32px;',
  'padding: 24px;'
);

// Fix 8: Reduce login-logo size
content = content.replace(
  'width: 72px;\n  height: 72px;',
  'width: 56px;\n  height: 56px;'
);

// Fix 9: Reduce login-brand margin bottom
content = content.replace(
  'margin-bottom: 28px;',
  'margin-bottom: 20px;'
);

// Fix 10: Reduce login-section margin bottom
content = content.replace(
  'margin-bottom: 24px;',
  'margin-bottom: 16px;'
);

// Fix 11: Reduce login-btn padding
content = content.replace(
  'padding: 12px;',
  'padding: 10px;'
);

// Fix 12: Reduce login-btn font size
content = content.replace(
  'font-size: 14px;',
  'font-size: 13px;'
);

// Fix 13: Reduce pin-display margin bottom
content = content.replace(
  'margin-bottom: 20px;',
  'margin-bottom: 12px;'
);

// Fix 14: Reduce pin-keypad margin bottom
content = content.replace(
  'margin-bottom: 20px;',
  'margin-bottom: 12px;'
);

fs.writeFileSync(file, content);
console.log('index.css fixed successfully');
