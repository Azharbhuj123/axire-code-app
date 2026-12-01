import { lazy, Suspense } from "react"
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useRouteError } from "react-router-dom"
import { RouteMeta } from "@/app/seo/route-meta-tags"
import { TitleBar } from "@/components/layouts/title-bar"
import AppLayout from "@/components/layouts/app-layout"
import { NotFoundPage } from "@/components/shared/not-found-page"
import { ErrorState } from "@/components/shared/error-state"
import { RouteFallback } from "@/components/shared/route-fallback"
import type { RouteHandle } from "@/components/layouts/breadcrumbs"
import { moduleGroups } from "@/app/config/modules"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"
import { ProtectedRoute, PublicOnlyRoute } from "./protected-route"

const LoginPage = lazy(() => import("@/features/authentication/components/login-page"))
const DesignSystemPage = lazy(() => import("@/features/design-system/design-system-page"))
const GettingStartedPage = lazy(() => import("@/features/onboarding/components/getting-started-page"))
const AiReceptionistPage = lazy(() => import("@/features/ai-receptionist/components/ai-receptionist-page"))
const AgentConfigurationPage = lazy(() => import("@/features/ai-receptionist/components/agent-configuration-page"))
const TestResponsePage = lazy(() => import("@/features/ai-receptionist/components/test-response-page"))
const VoiceSettingsPage = lazy(() => import("@/features/ai-receptionist/components/voice-settings-page"))
const ConversationsPage = lazy(() => import("@/features/conversations/components/conversations-page"))
const CallHistoryPage = lazy(() => import("@/features/call-history/components/call-history-page"))
const LeadsPage = lazy(() => import("@/features/leads/components/leads-page"))
const LeadProfilePage = lazy(() => import("@/features/leads/components/lead-profile-page"))
const CustomersPage = lazy(() => import("@/features/customers/components/customers-page"))
const CustomerProfilePage = lazy(() => import("@/features/customers/components/customer-profile-page"))
const CustomerPropertiesPage = lazy(() => import("@/features/customers/components/customer-sub-pages").then((m) => ({ default: m.CustomerPropertiesPage })))
const CustomerInsightsPage = lazy(() => import("@/features/customers/components/customer-sub-pages").then((m) => ({ default: m.CustomerInsightsPage })))
const CalendarPage = lazy(() => import("@/features/calendar/components/calendar-page"))
const AppointmentsPage = lazy(() => import("@/features/calendar/components/appointments-page"))
const AppointmentDetailPage = lazy(() => import("@/features/calendar/components/appointment-detail-page"))
const TeamAvailabilityPage = lazy(() => import("@/features/calendar/components/team-availability-page"))
const QuotationsPage = lazy(() => import("@/features/quotations/components/quotations-page"))
const QuoteBuilderPage = lazy(() => import("@/features/quotations/components/quote-builder-page"))
const ContractsPage = lazy(() => import("@/features/contracts/components/contracts-page"))
const SignContractPage = lazy(() => import("@/features/contracts/components/sign-contract-page"))
const InvoicesPage = lazy(() => import("@/features/invoices/components/invoices-page"))
const InvoiceDetailPage = lazy(() => import("@/features/invoices/components/invoice-detail-page"))
const JobsPage = lazy(() => import("@/features/jobs/components/jobs-page"))
const JobDetailPage = lazy(() => import("@/features/jobs/components/job-detail-page"))
const AutomationsPage = lazy(() => import("@/features/automations/components/automations-page"))
const RunDetailPage = lazy(() => import("@/features/automations/components/run-detail-page"))
const ReviewsPage = lazy(() => import("@/features/reviews/components/reviews-page"))
const ReviewRequestPage = lazy(() => import("@/features/reviews/components/review-request-page"))
const AnalyticsPage = lazy(() => import("@/features/analytics/components/analytics-page"))
const IntegrationsPage = lazy(() => import("@/features/integrations/components/integrations-page"))
const SettingsPage = lazy(() => import("@/features/settings/components/settings-page"))
const SupportPage = lazy(() => import("@/features/support/components/support-page"))
const ArticlePage = lazy(() => import("@/features/support/components/article-page"))
const CallDetailPage = lazy(() => import("@/features/call-history/components/call-detail-page"))
const DashboardPage = lazy(() => import("@/features/dashboard/components/dashboard-page"))

function RouteError() {
  const error = useRouteError()
  return (
    <div className="grid min-h-svh place-items-center bg-background p-4">
      <ErrorState
        title="This page ran into a problem"
        details={error instanceof Error ? (error.stack ?? error.message) : String(error)}
        onRetry={() => window.location.reload()}
        showHome
      />
    </div>
  )
}

/** The sidebar group a page belongs to, so the breadcrumb says where you are ("Grow & Optimize" for Automations), not one label for a whole list of pages. */
const crumbFor = (path: string, fallback: string) =>
  moduleGroups.find((g) => g.pages.some((p) => p.path !== "/" && (path === p.path || path.startsWith(`${p.path}/`))))?.label ?? fallback

const withSuspense = (el: React.ReactNode) => <Suspense fallback={<RouteFallback />}>{el}</Suspense>

const RootLayout = () => (
  <>
    <RouteMeta />
    <TitleBar />
    <Outlet />
  </>
)

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { element: <PublicOnlyRoute />, children: [{ path: "/login", element: withSuspense(<LoginPage />) }] },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            handle: { crumb: "Workspace" } satisfies RouteHandle,
            children: [
              { index: true, handle: { crumb: "Overview", moduleTabs: false } satisfies RouteHandle, element: withSuspense(<DashboardPage />) },
              { path: "/getting-started", handle: { crumb: "Overview", moduleTabs: false } satisfies RouteHandle, element: withSuspense(<GettingStartedPage />) },
              ...(
                [
                  ["/ai-receptionist", <AiReceptionistPage />],
                  ["/ai-receptionist/configuration", <AgentConfigurationPage />],
                  ["/ai-receptionist/test", <TestResponsePage />],
                  ["/voice-agent", <VoiceSettingsPage />],
                  ["/conversations", <ConversationsPage />],
                  ["/call-history", <CallHistoryPage />],
                  ["/call-history/:callId", <CallDetailPage />],
                ] as const
              ).map(([path, page]) => ({
                path,
                handle: { crumb: crumbFor(path, "AI & Communication"), moduleTabs: false } satisfies RouteHandle,
                element: withSuspense(page),
              })),
              ...(
                [
                  ["/leads", <LeadsPage />],
                  ["/leads/:leadId", <LeadProfilePage />],
                  ["/customers", <CustomersPage />],
                  ["/customers/properties", <CustomerPropertiesPage />],
                  ["/customers/insights", <CustomerInsightsPage />],
                  ["/customers/:customerId", <CustomerProfilePage />],
                ] as const
              ).map(([path, page]) => ({
                path,
                handle: { crumb: crumbFor(path, "Customer Management"), moduleTabs: false } satisfies RouteHandle,
                element: withSuspense(page),
              })),
              ...(
                [
                  ["/calendar", <CalendarPage />],
                  ["/calendar/appointments", <AppointmentsPage />],
                  ["/calendar/appointments/:appointmentId", <AppointmentDetailPage />],
                  ["/calendar/team", <TeamAvailabilityPage />],
                ] as const
              ).map(([path, page]) => ({
                path,
                handle: { crumb: crumbFor(path, "Scheduling"), moduleTabs: false } satisfies RouteHandle,
                element: withSuspense(page),
              })),
              ...(
                [
                  ["/quotations", <QuotationsPage />],
                  ["/quotations/new", <QuoteBuilderPage />],
                  ["/quotations/:quoteId/edit", <QuoteBuilderPage />],
                  ["/invoices", <InvoicesPage />],
                  ["/invoices/:invoiceId", <InvoiceDetailPage />],
                  ["/jobs", <JobsPage />],
                  ["/jobs/:jobId", <JobDetailPage />],
                  ["/automations", <AutomationsPage />],
                  ["/automations/runs/:runId", <RunDetailPage />],
                  ["/reviews", <ReviewsPage />],
                  ["/reviews/request", <ReviewRequestPage />],
                  ["/analytics", <AnalyticsPage />],
                  ["/integrations", <IntegrationsPage />],
                  ["/settings", <SettingsPage />],
                  ["/business-profile", <Navigate to="/settings" replace />],
                  ["/team", <Navigate to="/settings?tab=team" replace />],
                  ["/billing", <Navigate to="/settings?tab=billing" replace />],
                  ["/support", <SupportPage />],
                  ["/support/articles/:articleId", <ArticlePage />],
                  ["/contracts", <ContractsPage />],
                  ["/contracts/:contractId/sign", <SignContractPage />],
                ] as const
              ).map(([path, page]) => ({
                path,
                handle: { crumb: crumbFor(path, "Customer Management"), moduleTabs: false } satisfies RouteHandle,
                element: withSuspense(page),
              })),
              // Every other page in the module map; placeholders until its feature module exists.
              ...moduleGroups.flatMap((g) =>
                g.pages
                  .filter((p) => !["/", "/getting-started", "/ai-receptionist", "/call-history", "/voice-agent", "/conversations", "/leads", "/customers", "/calendar", "/quotations", "/contracts", "/invoices", "/jobs", "/automations", "/reviews", "/analytics", "/integrations", "/settings", "/business-profile", "/team", "/billing"].includes(p.path))
                  .map((p) => ({ path: p.path, handle: { crumb: g.label } satisfies RouteHandle, element: <ComingSoonPage title={p.title} /> })),
              ),
              { path: "*", element: <NotFoundPage /> },
            ],
          },
        ],
      },
      // Visual reference for the design system; development builds only.
      ...(import.meta.env.DEV
        ? [{ element: <AppLayout />, children: [{ path: "/design-system", handle: { crumb: "Design system" } satisfies RouteHandle, element: <DesignSystemPage /> }] }]
        : []),
      { path: "*", element: <NotFoundPage fullScreen /> },
    ],
  },
])

export const AppRouter = () => <RouterProvider router={router} />
