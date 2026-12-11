const fs = require('fs');
const file = 'frontend/src/components/LoginPage.tsx';
let content = fs.readFileSync(file, 'utf8');

// Fix 1: Reduce pin keypad button sizes - change fontSize from 16px to 14px, minHeight from 40px to 32px
content = content.replace(
  'style={{ fontSize: \"16px\", minHeight: \"40px\" }}',
  'style={{ fontSize: \"14px\", minHeight: \"32px\" }}'
);

// Fix 2: Reduce the 0 button size
content = content.replace(
  'style={{ fontSize: \"16px\", minHeight: \"40px\", gridColumn: \"span 2\" }}',
  'style={{ fontSize: \"14px\", minHeight: \"32px\", gridColumn: \"span 2\" }}'
);

// Fix 3: Reduce backspace button size
content = content.replace(
  'style={{ fontSize: \"16px\", minHeight: \"40px\", gridColumn: \"span 1\" }}',
  'style={{ fontSize: \"14px\", minHeight: \"32px\", gridColumn: \"span 1\" }}'
);

// Fix 4: Reduce login-btn padding and font size
content = content.replace(
  'style={{ padding: \"10px 16px\", fontSize: \"14px\" }}',
  'style={{ padding: \"8px 12px\", fontSize: \"13px\" }}'
);

// Fix 5: Make title font size smaller to fit in one line - change from 20px to 16px
content = content.replace(
  'style={{ whiteSpace: \"nowrap\", fontSize: \"20px\" }}',
  'style={{ whiteSpace: \"nowrap\", fontSize: \"16px\" }}'
);

// Fix 6: Reduce role-tab padding to make them more compact
content = content.replace(
  'padding: 14px 8px',
  'padding: 10px 6px'
);

// Fix 7: Reduce pin-display dot size
content = content.replace(
  'width: 36px; height: 36px',
  'width: 28px; height: 28px'
);

// Fix 8: Reduce pin-display font size
content = content.replace(
  'font-size: 24px',
  'font-size: 18px'
);

// Fix 9: Reduce login-section margin bottom
content = content.replace(
  'margin-bottom: 24px',
  'margin-bottom: 16px'
);

// Fix 10: Reduce login-card padding
content = content.replace(
  'padding: 32px',
  'padding: 24px'
);

// Fix 11: Reduce login-logo size
content = content.replace(
  'width: 72px; height: 72px',
  'width: 56px; height: 56px'
);

// Fix 12: Reduce login-brand margin bottom
content = content.replace(
  'margin-bottom: 28px',
  'margin-bottom: 20px'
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

// Fix 15: Reduce pin-keypad gap
content = content.replace(
  'gap: 6px;',
  'gap: 4px;'
);

fs.writeFileSync(file, content);
console.log('LoginPage.tsx fixed successfully');
