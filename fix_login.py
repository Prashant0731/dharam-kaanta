# -*- coding: utf-8 -*-
import re

# Fix LoginPage.tsx - UI improvements
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\LoginPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Combine title and subtitle into single line
old_brand = '''          {/* Brand Header */}
          <div className='login-brand'>
            <div className='login-logo'>
              <Settings className='w-10 h-10 text-white' />
            </div>
            <h1 className='login-title'>Dharam Kaanta</h1>
            <p className='login-subtitle'>Weighbridge Management System</p>
          </div>'''

new_brand = '''          {/* Brand Header */}
          <div className='login-brand'>
            <div className='login-logo'>
              <Settings className='w-10 h-10 text-white' />
            </div>
            <h1 className='login-title'>Dharam Kaanta - Weighbridge Management System</h1>
          </div>'''

content = content.replace(old_brand, new_brand)

# 2. Fix role tabs to be smaller
old_role_tabs = '''            <div className='role-tabs' role='tablist'>
              {(['admin', 'operator', 'viewer'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  role='tab'
                  aria-selected={selectedRole === role}
                  className={'role-tab ' + (selectedRole === role ? 'active' : '')}
                  onClick={() => handleRoleChange(role)}
                >
                  <span className='role-icon'>
                    {role === 'admin' && <Shield className='w-5 h-5' />}
                    {role === 'operator' && <User className='w-5 h-5' />}
                    {role === 'viewer' && <Eye className='w-5 h-5' />}
                  </span>
                  <span className='role-name'>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                  <span className='role-desc'>
                    {role === 'admin' && 'Full Access'}
                    {role === 'operator' && 'Edit Entries'}
                    {role === 'viewer' && 'View Only'}
                  </span>
                </button>
              ))}
            </div>'''

new_role_tabs = '''            <div className='role-tabs' role='tablist'>
              {(['admin', 'operator', 'viewer'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  role='tab'
                  aria-selected={selectedRole === role}
                  className={'role-tab ' + (selectedRole === role ? 'active' : '')}
                  onClick={() => handleRoleChange(role)}
                >
                  <span className='role-icon'>
                    {role === 'admin' && <Shield className='w-4 h-4' />}
                    {role === 'operator' && <User className='w-4 h-4' />}
                    {role === 'viewer' && <Eye className='w-4 h-4' />}
                  </span>
                  <span className='role-name'>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                  <span className='role-desc'>
                    {role === 'admin' && 'Full Access'}
                    {role === 'operator' && 'Edit Entries'}
                    {role === 'viewer' && 'View Only'}
                  </span>
                </button>
              ))}
            </div>'''

content = content.replace(old_role_tabs, new_role_tabs)

# 3. Fix PIN keypad buttons to be smaller
old_keypad = '''            <div className='pin-keypad' role='grid' aria-label='PIN keypad'>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className='pin-key'
                  role='gridcell'
                  disabled={isLoading}
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => handleKeyPress('0')}
                className='pin-key pin-key-zero'
                role='gridcell'
                disabled={isLoading}
              >
                0
              </button>
              <button
                onClick={() => handleKeyPress('backspace')}
                className='pin-key pin-key-backspace'
                role='gridcell'
                aria-label='Backspace'
                disabled={isLoading || pin.length === 0}
              >
                <Delete className='w-5 h-5' />
              </button>
            </div>'''

new_keypad = '''            <div className='pin-keypad' role='grid' aria-label='PIN keypad'>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className='pin-key'
                  role='gridcell'
                  disabled={isLoading}
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => handleKeyPress('0')}
                className='pin-key pin-key-zero'
                role='gridcell'
                disabled={isLoading}
              >
                0
              </button>
              <button
                onClick={() => handleKeyPress('backspace')}
                className='pin-key pin-key-backspace'
                role='gridcell'
                aria-label='Backspace'
                disabled={isLoading || pin.length === 0}
              >
                <Delete className='w-4 h-4' />
              </button>
            </div>'''

content = content.replace(old_keypad, new_keypad)

# 4. Make the login button smaller
old_login_btn = '''            <button
              onClick={handleLogin}
              disabled={isLoading || pin.length !== 4}
              className='login-btn'
            >
              {isLoading ? 'Logging in...' : 'Unlock System'}
            </button>'''

new_login_btn = '''            <button
              onClick={handleLogin}
              disabled={isLoading || pin.length !== 4}
              className='login-btn'
              style={{ padding: '10px 20px', fontSize: '14px' }}
            >
              {isLoading ? 'Logging in...' : 'Unlock System'}
            </button>'''

content = content.replace(old_login_btn, new_login_btn)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\LoginPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('LoginPage.tsx fixed')
