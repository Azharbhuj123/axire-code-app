import type { ReactNode } from "react"
import { Provider as ReduxProvider } from "react-redux"
import { QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "@/components/ui/toast"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { store } from "@/app/store"
import { queryClient } from "./query-client"
import { configureApiClient } from "@/services/api/client"
import { selectToken, signedOut } from "@/store/slices/auth-slice"

configureApiClient({
  getToken: () => selectToken(store.getState()),
  onUnauthorized: () => {
    store.dispatch(signedOut())
    queryClient.clear()
  },
})

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <Toaster>
          <ErrorBoundary>{children}</ErrorBoundary>
        </Toaster>
      </QueryClientProvider>
    </ReduxProvider>
  )
}
