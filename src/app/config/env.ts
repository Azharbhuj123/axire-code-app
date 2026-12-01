export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api",
  /** Shows the "Demo mode" labels from the design. Off by default. */
  demoMode: import.meta.env.VITE_DEMO_MODE === "true",
  /** Desktop app installers. Set per-OS URLs at build time; the fallback is the GitHub releases page. */
  desktop: {
    releases: "https://github.com/Azharbhuj123/axire-code-app/releases/latest",
    mac: import.meta.env.VITE_DESKTOP_DOWNLOAD_MAC as string | undefined,
    windows: import.meta.env.VITE_DESKTOP_DOWNLOAD_WINDOWS as string | undefined,
    linux: import.meta.env.VITE_DESKTOP_DOWNLOAD_LINUX as string | undefined,
  },
} as const
