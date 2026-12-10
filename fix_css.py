with open('frontend/src/index.css', 'r', encoding='utf-8') as f:
    content = f.read()

# Find the LOGIN PAGE STYLES section's pin-key-zero and pin-key-backspace
old = '''.pin-key-zero {
    grid-column: span 3;
    aspect-ratio: 3 / 1;
  }
  
  .pin-key-backspace {
    grid-column: span 3;
    aspect-ratio: 3 / 1;
  }
  
  .pin-key-backspace svg {
    width: 22px;
    height: 22px;
    stroke: var(--navy-deep);
  }'''

new = '''.pin-key-zero {
    grid-column: span 2;
    aspect-ratio: 2 / 1;
  }
  
  .pin-key-backspace {
    grid-column: span 1;
    aspect-ratio: 1 / 1;
  }
  
  .pin-key-backspace svg {
    width: 22px;
    height: 22px;
    stroke: var(--navy-deep);
  }'''

if old in content:
    content = content.replace(old, new)
    with open('frontend/src/index.css', 'w', encoding='utf-8') as f:
        f.write(content)
    print('Fixed login page PIN keypad CSS')
else:
    print('Pattern not found')
