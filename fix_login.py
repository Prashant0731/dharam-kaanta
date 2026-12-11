with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\LoginPage.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Find the pin-keypad style and make it more compact
old = "style={{ gap: '8px', marginBottom: '16px' }}"
new = "style={{ gap: '6px', marginBottom: '12px' }}"
content = content.replace(old, new)

# Also reduce the pin-display gap
old2 = "gap: 8px"
new2 = "gap: 6px"
content = content.replace(old2, new2)

# Reduce pin-dot size
old3 = "width: 36px;\n    height: 36px;"
new3 = "width: 28px;\n    height: 28px;"
content = content.replace(old3, new3)

# Reduce pin-key size and minHeight
old4 = "style={{ fontSize: '20px', minHeight: '52px' }}"
new4 = "style={{ fontSize: '18px', minHeight: '44px' }}"
content = content.replace(old4, new4)

# Reduce pin-key-zero and pin-key-backspace minHeight
content = content.replace(
    "className='pin-key pin-key-zero'\n                role='gridcell'\n                disabled={isLoading}\n                style={{ fontSize: '20px', minHeight: '52px' }}",
    "className='pin-key pin-key-zero'\n                role='gridcell'\n                disabled={isLoading}\n                style={{ fontSize: '18px', minHeight: '44px' }}"
)
content = content.replace(
    "className='pin-key pin-key-backspace'\n                role='gridcell'\n                aria-label='Backspace'\n                disabled={isLoading or pin.length === 0}\n                style={{ fontSize: '20px', minHeight: '52px' }}",
    "className='pin-key pin-key-backspace'\n                role='gridcell'\n                aria-label='Backspace'\n                disabled={isLoading or pin.length === 0}\n                style={{ fontSize: '18px', minHeight: '44px' }}"
)

# Reduce login button padding
old6 = "style={{ padding: '10px 16px', fontSize: '14px' }}"
new6 = "style={{ padding: '8px 12px', fontSize: '13px' }}"
content = content.replace(old6, new6)

with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\LoginPage.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("Done!")
