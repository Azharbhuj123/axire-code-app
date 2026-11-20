export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api",
  /** Shows the "Demo mode" labels from the design. Off by default. */
  demoMode: import.meta.env.VITE_DEMO_MODE === "true",
} as const
