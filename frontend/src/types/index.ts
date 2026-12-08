
export type UserRole = 'admin' | 'operator';

export interface WeighbridgeEntry {
  id?: string;
  sno: number;
  tyreType: string;
  vehicle: string;
  tare: string;
  gross: string;
  vehiclePhoto: string;
  grossPhoto: string;
  tarePhoto: string;
  net: number;
  money: number;
  saved: boolean;
  createdAt?: string;
  updatedAt?: string;
  role?: UserRole;
}

export interface DashboardStats {
  totalEntries: number;
  todayEntries: number;
  totalWeight: number;
  totalAmount: number;
}

export interface ExportOptions {
  format: 'excel' | 'pdf' | 'word';
  dateFrom?: string;
  dateTo?: string;
  vehicleFilter?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface ExportRow {
  sno: number;
  tyreType: string;
  vehicle: string;
  tare: string;
  gross: string;
  net: number;
  amount: number;
  vehiclePhoto: string;
  grossPhoto: string;
  tarePhoto: string;
  status: string;
  createdAt: string;
}
