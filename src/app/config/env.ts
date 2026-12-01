const RELEASE = "https://github.com/Azharbhuj123/axire-code-app/releases/latest/download"

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
  /** Shows the "Demo mode" labels from the design. Off by default. */
  demoMode: import.meta.env.VITE_DEMO_MODE === "true",
  /** Desktop installers: direct download links to the latest GitHub release (fixed file names). Override per OS at build time. */
  desktop: {
    mac: (import.meta.env.VITE_DESKTOP_DOWNLOAD_MAC as string | undefined) ?? `${RELEASE}/Axirecode-macOS-arm64.dmg`,
    macIntel: `${RELEASE}/Axirecode-macOS-x64.dmg`,
    windows: (import.meta.env.VITE_DESKTOP_DOWNLOAD_WINDOWS as string | undefined) ?? `${RELEASE}/Axirecode-Windows-x64.exe`,
    linux: (import.meta.env.VITE_DESKTOP_DOWNLOAD_LINUX as string | undefined) ?? `${RELEASE}/Axirecode-Linux-x64.AppImage`,
  },
} as const
