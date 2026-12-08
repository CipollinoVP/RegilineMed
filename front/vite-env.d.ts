/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Адрес бэкенда, например https://api.example.ru */
  readonly VITE_API_URL?: string;
  /** Ключ Google Maps Embed API для карты в контактах */
  readonly GOOGLE_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
