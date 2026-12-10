/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_SUBTITLE: string;
  readonly VITE_DEFAULT_PIN: string;
  readonly VITE_DEFAULT_OPERATORS: string;
  readonly VITE_DEFAULT_ACTIVE_OPERATOR: string;
  readonly VITE_DEFAULT_MATERIALS: string;
  readonly VITE_DEFAULT_PARTIES: string;
  readonly VITE_DEFAULT_VEHICLES: string;
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
