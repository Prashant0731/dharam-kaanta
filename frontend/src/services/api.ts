import { Entry, Settings, User, EntryExitType } from '../types';

// Get API base URL from environment or use default
const API_BASE_URL =
  (import.meta as any).env?.VITE_API_URL ||
  'https://dharam-kaanta.onrender.com/api/v1';

// Transform backend entry to frontend Entry type
function transformEntry(backendEntry: any): Entry {
  return {
    id: parseInt(backendEntry.sno) || Date.now(),
    invoiceNo: backendEntry.invoiceNo || backendEntry.id || '',
    date: backendEntry.createdAt
      ? new Date(backendEntry.createdAt).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    time: backendEntry.createdAt
      ? new Date(backendEntry.createdAt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      : new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
    vehicleNo: backendEntry.vehicle || '',
    partyName: backendEntry.partyName || '',
    material: backendEntry.tyreType || 'Radial',
    gross: parseFloat(backendEntry.gross) || 0,
    tare: parseFloat(backendEntry.tare) || 0,
    net: backendEntry.net || 0,
    entryExit: (backendEntry.entryExit || 'Entry') as EntryExitType,
    remark: backendEntry.remark || '',
    operator: backendEntry.operator || '',
    photos: {
      vehicle: backendEntry.vehiclePhoto || '',
      gross: backendEntry.grossPhoto || '',
      tare: backendEntry.tarePhoto || '',
    },
  };
}

// Transform frontend Entry to backend format
function transformEntryToBackend(entry: Partial<Entry>): any {
  return {
    sno: entry.id,
    vehicle: entry.vehicleNo,
    tare: entry.tare?.toString(),
    gross: entry.gross?.toString(),
    tyre_type: entry.material || 'Radial',
    vehiclePhoto: entry.photos?.vehicle,
    grossPhoto: entry.photos?.gross,
    tarePhoto: entry.photos?.tare,
    partyName: entry.partyName,
    entryExit: entry.entryExit,
    remark: entry.remark,
    operator: entry.operator,
    invoiceNo: entry.invoiceNo,
  };
}

// Transform backend user to frontend User type
function transformUser(backendUser: any): User {
  return {
    id: backendUser.id,
    name: backendUser.name,
    role: backendUser.role as 'admin' | 'operator' | 'viewer',
    pin: backendUser.pin,
  };
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(API_BASE_URL + endpoint, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || 'HTTP error ' + response.status);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// Default settings - use config for environment-based defaults
import { getConfig } from '../config';
const config = getConfig();

const DEFAULT_SETTINGS: Settings = {
  title: config.appName,
  subtitle: config.appSubtitle,
  address: '',
  gst: '',
  logo: '',
  operators: config.defaultOperators,
  activeOperator: config.defaultActiveOperator,
  materials: config.defaultMaterials,
  parties: config.defaultParties,
  vehicles: config.defaultVehicles,
  pin: config.defaultPin,
  seeded: false,
  timezone: config.defaultTimezone,
  timeFormat: config.defaultTimeFormat,
};

// Entries API
export const entriesApi = {
  async getAll(params?: {
    skip?: number;
    limit?: number;
    search?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<Entry[]> {
    const query = new URLSearchParams();
    if (params?.skip) query.set('skip', params.skip.toString());
    if (params?.limit) query.set('limit', params.limit.toString());
    if (params?.search) query.set('search', params.search);
    if (params?.date_from) query.set('date_from', params.date_from);
    if (params?.date_to) query.set('date_to', params.date_to);

    const data = await fetchApi<any[]>('/entries?' + query.toString());
    return data.map(transformEntry);
  },

  async getById(id: string): Promise<Entry> {
    const data = await fetchApi<any>('/entries/' + id);
    return transformEntry(data);
  },

  async create(entry: Omit<Entry, 'id'>): Promise<Entry> {
    const backendEntry = transformEntryToBackend(entry);
    const data = await fetchApi<any>('/entries', {
      method: 'POST',
      body: JSON.stringify(backendEntry),
    });
    return transformEntry(data);
  },

  async update(id: string, updates: Partial<Entry>): Promise<Entry> {
    const backendUpdates = transformEntryToBackend(updates);
    const data = await fetchApi<any>('/entries/' + id, {
      method: 'PUT',
      body: JSON.stringify(backendUpdates),
    });
    return transformEntry(data);
  },

  async delete(id: string): Promise<void> {
    // id is the backend UUID (invoiceNo) passed directly from DashboardPage
    await fetchApi<void>('/entries/' + id, { method: 'DELETE' });
  },

  async bulkCreate(entries: Omit<Entry, 'id'>[]): Promise<Entry[]> {
    const backendEntries = entries.map(transformEntryToBackend);
    const data = await fetchApi<any[]>('/entries/bulk', {
      method: 'POST',
      body: JSON.stringify(backendEntries),
    });
    return data.map(transformEntry);
  },

  async getStats(): Promise<{
    totalEntries: number;
    savedEntries: number;
    todayEntries: number;
    totalWeight: number;
    totalRevenue: number;
  }> {
    return fetchApi('/stats');
  },

  async export(
    format: 'excel' | 'pdf' | 'word',
    params?: {
      date_from?: string;
      date_to?: string;
      vehicle_filter?: string;
    }
  ): Promise<Blob> {
    const query = new URLSearchParams();
    query.set('format', format);
    if (params?.date_from) query.set('date_from', params.date_from);
    if (params?.date_to) query.set('date_to', params.date_to);
    if (params?.vehicle_filter) query.set('vehicle_filter', params.vehicle_filter);

    const response = await fetch(API_BASE_URL + '/export?' + query.toString());
    if (!response.ok) {
      throw new Error('Export failed');
    }
    return response.blob();
  },
};

// Users API
export const usersApi = {
  async getAll(): Promise<User[]> {
    const data = await fetchApi<any[]>('/users');
    return data.map(transformUser);
  },

  async getById(id: string): Promise<User> {
    const data = await fetchApi<any>('/users/' + id);
    return transformUser(data);
  },

  async create(user: Omit<User, 'id'>): Promise<User> {
    const data = await fetchApi<any>('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
    return transformUser(data);
  },

  async update(id: string, updates: Partial<User>): Promise<User> {
    const data = await fetchApi<any>('/users/' + id, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return transformUser(data);
  },

  async delete(id: string): Promise<void> {
    await fetchApi<void>('/users/' + id, { method: 'DELETE' });
  },
};

// Settings API (now using backend endpoints)
export const settingsApi = {
  async get(): Promise<Settings> {
    try {
      const data = await fetchApi<any>('/settings');
      return {
        title: data.title,
        subtitle: data.subtitle,
        address: data.address || '',
        gst: data.gst || '',
        logo: data.logo || '',
        operators: data.operators || [],
        activeOperator: data.activeOperator || '',
        materials: data.materials || [],
        parties: data.parties || [],
        vehicles: data.vehicles || [],
        pin: data.pin || '1234',
        seeded: data.seeded || false,
        timezone: data.timezone || config.defaultTimezone,
        timeFormat: data.timeFormat || config.defaultTimeFormat,
      };
    } catch (error) {
      console.warn('Failed to fetch settings from backend, using defaults:', error);
      return DEFAULT_SETTINGS;
    }
  },

  async update(settings: Partial<Settings>): Promise<Settings> {
    try {
      // Filter out undefined values from partial settings
      const filtered: Record<string, any> = {};
      for (const key of Object.keys(settings)) {
        const value = (settings as any)[key];
        if (value !== undefined) {
          filtered[key] = value;
        }
      }
      const data = await fetchApi<any>('/settings', {
        method: 'PUT',
        body: JSON.stringify(filtered),
      });
      return {
        title: data.title,
        subtitle: data.subtitle,
        address: data.address || '',
        gst: data.gst || '',
        logo: data.logo || '',
        operators: data.operators || [],
        activeOperator: data.activeOperator || '',
        materials: data.materials || [],
        parties: data.parties || [],
        vehicles: data.vehicles || [],
        pin: data.pin || '1234',
        seeded: data.seeded || false,
        timezone: data.timezone || config.defaultTimezone,
        timeFormat: data.timeFormat || config.defaultTimeFormat,
      };
    } catch (error) {
      console.warn('Failed to update settings on backend, using localStorage:', error);
      // Fallback to localStorage
      const current = await this.get();
      const filtered: Record<string, any> = {};
      for (const key of Object.keys(settings)) {
        const value = (settings as any)[key];
        if (value !== undefined) {
          filtered[key] = value;
        }
      }
      const updated = { ...current, ...filtered } as Settings;
      localStorage.setItem('dharam_kaanta_settings', JSON.stringify(updated));
      return updated;
    }
  },
};

// Auth API
export const authApi = {
  async login(name: string, pin: string): Promise<{ user: User; message: string }> {
    return fetchApi('/login', {
      method: 'POST',
      body: JSON.stringify({ name, pin }),
    });
  },
};

// Google Sheets Sync API
export const sheetsApi = {
  async getStatus(): Promise<{
    enabled: boolean;
    spreadsheet_id: string | null;
    sheet_name: string;
  }> {
    return fetchApi('/sheets/status');
  },

  async testConnection(): Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }> {
    return fetchApi('/sheets/test', { method: 'POST' });
  },

  async syncAll(): Promise<{
    success: boolean;
    message?: string;
    error?: string;
    synced_count?: number;
  }> {
    return fetchApi('/sheets/sync', { method: 'POST' });
  },
};

// Health check
export async function checkHealth(): Promise<{
  status: string;
  db_type: string;
}> {
  // Health endpoint is at root level, not under /api/v1
  const response = await fetch('https://dharam-kaanta.onrender.com/health', {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  return response.json();
}
