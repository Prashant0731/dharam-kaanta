with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\config.ts", "w", encoding="utf-8") as f:
    f.write("""// Frontend Configuration
// All configurable values should be defined here and loaded from environment variables

export interface AppConfig {
  appName: string;
  appSubtitle: string;
  defaultPin: string;
  defaultOperators: string[];
  defaultMaterials: string[];
  defaultParties: string[];
  defaultVehicles: string[];
  defaultActiveOperator: string;
  apiBaseUrl: string;
  defaultTimezone: string;
  defaultTimeFormat: "12h" | "24h";
}

// Default configuration values (can be overridden by environment variables)
const defaultConfig: AppConfig = {
  appName: import.meta.env.VITE_APP_NAME || '"'"'Dharam Kaanta'"'"',
  appSubtitle: import.meta.env.VITE_APP_SUBTITLE || '"'"'Weighbridge Management System'"'"',
  defaultPin: import.meta.env.VITE_DEFAULT_PIN || '"'"'1234'"'"',
  defaultOperators: (import.meta.env.VITE_DEFAULT_OPERATORS || '"'"'Operator 1,Operator 2'"'"').split(","),
  defaultMaterials: (import.meta.env.VITE_DEFAULT_MATERIALS || '"'"'Sand,Gravel (20mm),Stone Dust,Cement (OPC 53),M-Sand'"'"').split(","),
  defaultParties: (import.meta.env.VITE_DEFAULT_PARTIES || '"'"'Shree Ram Traders,Mahadev Construction,Jai Bhole Cement,Sai Stone Crusher,Om Sai Traders'"'"').split(","),
  defaultVehicles: (import.meta.env.VITE_DEFAULT_VEHICLES || '"'"'MH-12-AB-1234,MH-12-CD-5678,MH-14-EF-9012,MH-12-GH-3456,MH-12-IJ-7890'"'"').split(","),
  defaultActiveOperator: import.meta.env.VITE_DEFAULT_ACTIVE_OPERATOR || '"'"'Operator 1'"'"',
  apiBaseUrl: import.meta.env.VITE_API_URL || '"'"'https://dharam-kaanta.onrender.com/api/v1'"'"',
  defaultTimezone: import.meta.env.VITE_DEFAULT_TIMEZONE || '"'"'Asia/Kolkata'"'"',
  defaultTimeFormat: (import.meta.env.VITE_DEFAULT_TIME_FORMAT as '"'"'12h'"'"' | '"'"'24h'"'"') || '"'"'12h'"'"',
};

// Export the config
export const appConfig: AppConfig = defaultConfig;

// Helper to get config value with fallback
export function getConfig(): AppConfig {
  return appConfig;
}
""")

print("Done!")
