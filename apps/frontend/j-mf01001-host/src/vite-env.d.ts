/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MF03110_USER_CENTER_ENTRY?: string;
  readonly VITE_MF04110_ORDER_CENTER_ENTRY?: string;
  readonly VITE_MF01110_SYSTEM_ADMIN_ENTRY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
