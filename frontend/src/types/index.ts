export type UserRole = "admin" | "operator" | "viewer";

export type ExportOptions = "excel" | "pdf" | "word";

export type EntryExitType = "Entry" | "Exit" | "Gross Only" | "Tare Only";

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
  entryExit: EntryExitType;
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
  logo: string;
  operators: string[];
  activeOperator: string;
  materials: string[];
  parties: string[];
  vehicles: string[];
  pin: string;
  seeded: boolean;
  timezone: string;
  timeFormat: "12h" | "24h";
  [key: string]: string | string[] | boolean;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  pin?: string;
}

export type ViewName = "dashboard" | "working" | "reports" | "search" | "settings" | "users" | "backup";

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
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

export interface WeighbridgeEntry {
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
  entryExit: EntryExitType;
  remark: string;
  operator: string;
  photos: {
    vehicle: string;
    gross: string;
    tare: string;
  };
}

export interface DashboardStats {
  totalEntries: number;
  todayEntries: number;
  totalNetWeight: number;
  todayNetWeight: number;
  uniqueVehicles: number;
  uniqueMaterials: number;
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

