/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_DEFAULT_LOCALE?: string;
  readonly VITE_QUOTE_API_URL?: string;
  readonly VITE_CONTACT_API_URL?: string;
  readonly VITE_CHAT_API_URL?: string;
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
