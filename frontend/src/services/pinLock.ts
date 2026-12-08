import { getSettings, updateSettings } from './storage';

let pinAttempts = 0;
const MAX_ATTEMPTS = 3;

// Verify PIN
export function verifyPin(inputPin: string): boolean {
  const settings = getSettings();
  return inputPin === settings.pin;
}

// Update PIN
export function updatePin(newPin: string): void {
  if (!/^\d{4}$/.test(newPin)) {
    throw new Error('PIN must be 4 digits');
  }
  updateSettings({ pin: newPin });
}

// Check if system is locked (called on app startup)
export function isSystemLocked(): boolean {
  try {
    return localStorage.getItem('dharam_kaanta_pin_locked') === 'true';
  } catch {
    return false;
  }
}

// Lock the system
export function lockSystem(): void {
  try {
    localStorage.setItem('dharam_kaanta_pin_locked', 'true');
  } catch (e) {
    console.error('Failed to lock system:', e);
  }
}

// Unlock the system
export function unlockSystem(): void {
  try {
    localStorage.setItem('dharam_kaanta_pin_locked', 'false');
    pinAttempts = 0;
  } catch (e) {
    console.error('Failed to unlock system:', e);
  }
}

// Get remaining attempts
export function getRemainingAttempts(): number {
  return MAX_ATTEMPTS - pinAttempts;
}

// Record failed attempt
export function recordFailedAttempt(): number {
  pinAttempts++;
  return MAX_ATTEMPTS - pinAttempts;
}

// Reset attempts (on successful unlock)
export function resetAttempts(): void {
  pinAttempts = 0;
}

// Check if max attempts reached
export function isMaxAttemptsReached(): boolean {
  return pinAttempts >= MAX_ATTEMPTS;
}
