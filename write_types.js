const fs = require('fs');
const content = \export type UserRole = 'admin' | 'operator';

export interface Entry {
  id: number;
  invoiceNo: string;
  date: string;
  time: string;
  vehicleNo: string;
  partyName: string;
  material: string;
  gross: number;
  tare: number;
  net: number;
  entryExit: 'Entry' | 'Exit';
  remark: string;
  operator: string;
  photos: {
    vehicle: string;
    gross: string;
    tare: string;
  };
}

export interface Settings {
  title: string;
  subtitle: string;
  address: string;
  gst: string;
  operators: string[];
  activeOperator: string;
  materials: string[];
  parties: string[];
  vehicles: string[];
  pin: string;
  seeded: boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  pin?: string;
}

export type ViewName = 'dashboard' | 'working' | 'reports' | 'search' | 'settings' | 'backup';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  buttons: Array<{
    label: string;
    className?: string;
    style?: string;
    onClick: () => void;
  }>;
}

export interface SlipData {
  invoiceNo: string;
  date: string;
  time: string;
  vehicleNo: string;
  partyName: string;
  material: string;
  gross: number;
  tare: number;
  net: number;
  operator: string;
  photos: {
    vehicle: string;
    gross: string;
    tare: string;
  };
  settings: Settings;
}
\;

fs.writeFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/types/index.ts', content);
console.log('Types written successfully!');
