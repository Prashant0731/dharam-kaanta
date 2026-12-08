import { Entry, Settings, User, ViewName } from '../types';
import { generateDemoEntries } from './canvasImage';

const STORAGE_KEYS = {
  ENTRIES: 'dharam_kaanta_entries',
  SETTINGS: 'dharam_kaanta_settings',
  USERS: 'dharam_kaanta_users',
  ACTIVE_VIEW: 'dharam_kaanta_active_view',
  PIN_LOCKED: 'dharam_kaanta_pin_locked',
} as const;

const DEFAULT_SETTINGS: Settings = {
  title: 'Dharam Kaanta',
  subtitle: 'Weighbridge Management System',
  address: '',
  gst: '',
  operators: ['Operator 1', 'Operator 2'],
  activeOperator: 'Operator 1',
  materials: ['Sand', 'Gravel (20mm)', 'Stone Dust', 'Cement (OPC 53)', 'M-Sand'],
  parties: ['Shree Ram Traders', 'Mahadev Construction', 'Jai Bhole Cement', 'Sai Stone Crusher', 'Om Sai Traders'],
  vehicles: ['MH-12-AB-1234', 'MH-12-CD-5678', 'MH-14-EF-9012', 'MH-12-GH-3456', 'MH-12-IJ-7890'],
  pin: '1234',
  seeded: false,
};

const DEFAULT_USERS: User[] = [
  { id: '1', name: 'Operator 1', role: 'operator' },
  { id: '2', name: 'Admin', role: 'admin' },
];

function getNextEntryId(): number {
  const entries = getEntries();
  if (entries.length === 0) return 1;
  return Math.max(...entries.map(e => e.id)) + 1;
}

// Entries
export function getEntries(): Entry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (data) {
      const entries = JSON.parse(data);
      return entries;
    }
  } catch (e) {
    console.error('Failed to parse entries:', e);
  }
  return [];
}

export function saveEntries(entries: Entry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save entries:', e);
  }
}

export function addEntry(entry: Omit<Entry, 'id'>): Entry {
  const entries = getEntries();
  const newEntry: Entry = { ...entry, id: getNextEntryId() };
  entries.push(newEntry);
  saveEntries(entries);
  return newEntry;
}

export function updateEntry(id: number, updates: Partial<Entry>): Entry | null {
  const entries = getEntries();
  const idx = entries.findIndex(e => e.id === id);
  if (idx >= 0) {
    entries[idx] = { ...entries[idx], ...updates };
    saveEntries(entries);
    return entries[idx];
  }
  return null;
}

export function deleteEntry(id: number): boolean {
  const entries = getEntries();
  const filtered = entries.filter(e => e.id !== id);
  if (filtered.length !== entries.length) {
    saveEntries(filtered);
    return true;
  }
  return false;
}

export function clearAllEntries(): void {
  saveEntries([]);
}

// Settings
export function getSettings(): Settings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) } as Settings;
    }
  } catch (e) {
    console.error('Failed to parse settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function updateSettings(updates: Partial<Settings>): Settings {
  const settings = getSettings();
  const newSettings = { ...settings, ...updates } as Settings;
  saveSettings(newSettings);
  return newSettings;
}

// Users
export function getUsers(): User[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to parse users:', e);
  }
  return DEFAULT_USERS;
}

export function saveUsers(users: User[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users:', e);
  }
}

export function addUser(user: Omit<User, 'id'>): User {
  const users = getUsers();
  const newUser: User = { ...user, id: crypto.randomUUID() };
  users.push(newUser);
  saveUsers(users);
  return newUser;
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...updates };
    saveUsers(users);
    return users[idx];
  }
  return null;
}

export function deleteUser(id: string): boolean {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== id);
  if (filtered.length !== users.length) {
    saveUsers(filtered);
    return true;
  }
  return false;
}

// Active View
export function getActiveView(): ViewName {
  try {
    const view = localStorage.getItem(STORAGE_KEYS.ACTIVE_VIEW) as ViewName;
    if (view) return view;
  } catch (e) {
    console.error('Failed to get active view:', e);
  }
  return 'dashboard';
}

export function setActiveView(view: ViewName): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_VIEW, view);
  } catch (e) {
    console.error('Failed to set active view:', e);
  }
}

// PIN Lock
export function isPinLocked(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.PIN_LOCKED) === 'true';
  } catch (e) {
    return false;
  }
}

export function setPinLocked(locked: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PIN_LOCKED, locked.toString());
  } catch (e) {
    console.error('Failed to set pin lock:', e);
  }
}

// Initialize with demo data if empty
export async function initializeStorage(): Promise<void> {
  const entries = getEntries();
  const settings = getSettings();
  
  if (entries.length === 0 && !settings.seeded) {
    // Generate demo entries with canvas images
    const demoEntries = await generateDemoEntries();
    
    demoEntries.forEach(e => addEntry(e));
    updateSettings({ seeded: true });
  }
}

// Export all data for backup
export function exportAllData(): { entries: Entry[]; settings: Settings; users: User[]; exportedAt: string } {
  return {
    entries: getEntries(),
    settings: getSettings(),
    users: getUsers(),
    exportedAt: new Date().toISOString(),
  };
}

// Import data from backup
export function importAllData(data: { entries: Entry[]; settings: Settings; users: User[] }, mode: 'merge' | 'replace'): void {
  if (mode === 'replace') {
    saveEntries(data.entries);
    saveSettings(data.settings);
    saveUsers(data.users);
  } else {
    // Merge mode
    const existingEntries = getEntries();
    const existingIds = new Set(existingEntries.map(e => e.id));
    const newEntries = data.entries.filter(e => !existingIds.has(e.id));
    saveEntries([...existingEntries, ...newEntries]);
    
    saveSettings({ ...getSettings(), ...data.settings } as Settings);
    
    const existingUsers = getUsers();
    const existingUserIds = new Set(existingUsers.map(u => u.id));
    const newUsers = data.users.filter(u => !existingUserIds.has(u.id));
    saveUsers([...existingUsers, ...newUsers]);
  }
}
