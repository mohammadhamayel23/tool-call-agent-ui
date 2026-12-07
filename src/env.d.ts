/// <reference types="vite/client" />

// Tells TypeScript which VITE_ variables exist, so typos become compile errors.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_DEFAULT_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
