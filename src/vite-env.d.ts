/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_DEMO_MODE?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Bridge exposed by the Electron preload script. Undefined in a normal browser. */
interface ElectronAPI {
  platform: NodeJS.Platform | string
  setTheme?: (pref: "light" | "dark" | "system") => void
  minimize?: () => void
  toggleMaximize?: () => void
  close?: () => void
  onMaximizeChange?: (cb: (maximized: boolean) => void) => () => void
  getVersion?: () => Promise<string>
}
interface Window {
  electronAPI?: ElectronAPI
}
