import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/main-layout";
import { AuthGuard, GuestGuard, OnboardingGate, RoleGuard } from "./auth-guard";
import { RouteError } from "./route-error";
import { PageSpinner } from "@/components/ui/spinner";
import type { AuthUser } from "@/store/auth.store";

function page(Component: React.ComponentType, roles?: AuthUser["role"][]) {
  const element = (
    <Suspense fallback={<PageSpinner />}>
      <Component />
    </Suspense>
  );
  return roles ? <RoleGuard roles={roles}>{element}</RoleGuard> : element;
}

const WelcomePage = lazy(() => import("@/pages/welcome/WelcomePage"));
const LoginPage = lazy(() => import("@/pages/login/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));
const TwoFactorPage = lazy(() => import("@/pages/auth/TwoFactorPage"));
const VerifyEmailPage = lazy(() => import("@/pages/auth/VerifyEmailPage"));
const EmailVerifiedPage = lazy(() => import("@/pages/auth/EmailVerifiedPage"));
const LockScreenPage = lazy(() => import("@/pages/auth/LockScreenPage"));
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"));
const AnalyticsPage = lazy(() => import("@/pages/dashboard/AnalyticsPage"));
const UsersPage = lazy(() => import("@/pages/users/UsersPage"));
const UserDetailPage = lazy(() => import("@/pages/users/UserDetailPage"));
const UserFormPage = lazy(() => import("@/pages/users/UserFormPage"));
const ProductsPage = lazy(() => import("@/pages/products/ProductsPage"));
const ProductDetailPage = lazy(() => import("@/pages/products/ProductDetailPage"));
const ProductFormPage = lazy(() => import("@/pages/products/ProductFormPage"));
const OrdersPage = lazy(() => import("@/pages/orders/OrdersPage"));
const OrderDetailPage = lazy(() => import("@/pages/orders/OrderDetailPage"));
const FinanceOverviewPage = lazy(() => import("@/pages/finance/FinanceOverviewPage"));
const InvoicesPage = lazy(() => import("@/pages/finance/InvoicesPage"));
const InvoiceFormPage = lazy(() => import("@/pages/finance/InvoiceFormPage"));
const InvoiceDetailPage = lazy(() => import("@/pages/finance/InvoiceDetailPage"));
const ExpensesPage = lazy(() => import("@/pages/finance/ExpensesPage"));
const TransactionsPage = lazy(() => import("@/pages/finance/TransactionsPage"));
const ReportsPage = lazy(() => import("@/pages/finance/ReportsPage"));
const BudgetsPage = lazy(() => import("@/pages/finance/BudgetsPage"));
const HrOverviewPage = lazy(() => import("@/pages/hr/HrOverviewPage"));
const EmployeesPage = lazy(() => import("@/pages/hr/EmployeesPage"));
const EmployeeProfilePage = lazy(() => import("@/pages/hr/EmployeeProfilePage"));
const OrgChartPage = lazy(() => import("@/pages/hr/OrgChartPage"));
const DepartmentsPage = lazy(() => import("@/pages/hr/DepartmentsPage"));
const AttendancePage = lazy(() => import("@/pages/hr/AttendancePage"));
const LeavePage = lazy(() => import("@/pages/hr/LeavePage"));
const PayrollPage = lazy(() => import("@/pages/hr/PayrollPage"));
const PayslipPage = lazy(() => import("@/pages/hr/PayslipPage"));
const RecruitmentPage = lazy(() => import("@/pages/hr/RecruitmentPage"));
const NotificationCenterPage = lazy(() => import("@/pages/notifications/NotificationCenterPage"));
const PricingPage = lazy(() => import("@/pages/utility/PricingPage"));
const HelpCenterPage = lazy(() => import("@/pages/utility/HelpCenterPage"));
const SearchResultsPage = lazy(() => import("@/pages/utility/SearchResultsPage"));
const ProfileTimelinePage = lazy(() => import("@/pages/utility/ProfileTimelinePage"));
const ServerErrorPage = lazy(() => import("@/pages/utility/ServerErrorPage"));
const MaintenancePage = lazy(() => import("@/pages/utility/MaintenancePage"));
const ComingSoonPage = lazy(() => import("@/pages/utility/ComingSoonPage"));
const ElementsPage = lazy(() => import("@/pages/ui-kit/ElementsPage"));
const OverlaysPage = lazy(() => import("@/pages/ui-kit/OverlaysPage"));
const TablesPage = lazy(() => import("@/pages/ui-kit/TablesPage"));
const ChartsPage = lazy(() => import("@/pages/ui-kit/ChartsPage"));
const NavigationPage = lazy(() => import("@/pages/ui-kit/NavigationPage"));
const TransferListPage = lazy(() => import("@/pages/ui-kit/TransferListPage"));
const CalendarPage = lazy(() => import("@/pages/calendar/CalendarPage"));
const ChatPage = lazy(() => import("@/pages/chat/ChatPage"));
const MailPage = lazy(() => import("@/pages/mail/MailPage"));
const TasksPage = lazy(() => import("@/pages/tasks/TasksPage"));
const CustomFieldsPage = lazy(() => import("@/pages/fields/CustomFieldsPage"));
const ProfilePage = lazy(() => import("@/pages/settings/ProfilePage"));
const AppearancePage = lazy(() => import("@/pages/settings/AppearancePage"));
const NotificationsPage = lazy(() => import("@/pages/settings/NotificationsPage"));
const BillingPage = lazy(() => import("@/pages/settings/BillingPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const ForbiddenPage = lazy(() => import("@/pages/ForbiddenPage"));

const EDITORS: AuthUser["role"][] = ["admin", "manager"];

export const router = createBrowserRouter([
  {
    path: "/welcome",
    element: page(WelcomePage),
    errorElement: <RouteError />,
  },
  {
    path: "/login",
    element: (
      <OnboardingGate>
        <GuestGuard>{page(LoginPage)}</GuestGuard>
      </OnboardingGate>
    ),
    errorElement: <RouteError />,
  },
  { path: "/403", element: page(ForbiddenPage), errorElement: <RouteError /> },
  // Auth screens stay reachable while signed in so they can be previewed from the sidebar.
  { path: "/register", element: page(RegisterPage), errorElement: <RouteError /> },
  { path: "/forgot-password", element: page(ForgotPasswordPage), errorElement: <RouteError /> },
  { path: "/reset-password", element: page(ResetPasswordPage), errorElement: <RouteError /> },
  { path: "/two-factor", element: page(TwoFactorPage), errorElement: <RouteError /> },
  { path: "/verify-email", element: page(VerifyEmailPage), errorElement: <RouteError /> },
  { path: "/email-verified", element: page(EmailVerifiedPage), errorElement: <RouteError /> },
  { path: "/lock-screen", element: page(LockScreenPage), errorElement: <RouteError /> },
  { path: "/500", element: page(ServerErrorPage), errorElement: <RouteError /> },
  { path: "/maintenance", element: page(MaintenancePage), errorElement: <RouteError /> },
  { path: "/coming-soon", element: page(ComingSoonPage), errorElement: <RouteError /> },
  {
    path: "/",
    element: (
      <OnboardingGate>
        <AuthGuard>
          <MainLayout />
        </AuthGuard>
      </OnboardingGate>
    ),
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: page(DashboardPage) },
          { path: "dashboard/analytics", element: page(AnalyticsPage) },
          { path: "users", element: page(UsersPage) },
          { path: "users/new", element: page(UserFormPage, EDITORS) },
          { path: "users/:id", element: page(UserDetailPage) },
          { path: "users/:id/edit", element: page(UserFormPage, EDITORS) },
          { path: "products", element: page(ProductsPage) },
          { path: "products/new", element: page(ProductFormPage, EDITORS) },
          { path: "products/:id", element: page(ProductDetailPage) },
          { path: "products/:id/edit", element: page(ProductFormPage, EDITORS) },
          { path: "orders", element: page(OrdersPage) },
          { path: "orders/:id", element: page(OrderDetailPage) },
          { path: "finance", element: page(FinanceOverviewPage) },
          { path: "finance/invoices", element: page(InvoicesPage) },
          { path: "finance/invoices/new", element: page(InvoiceFormPage, EDITORS) },
          { path: "finance/invoices/:id", element: page(InvoiceDetailPage) },
          { path: "finance/expenses", element: page(ExpensesPage) },
          { path: "finance/transactions", element: page(TransactionsPage) },
          { path: "finance/reports", element: page(ReportsPage) },
          { path: "finance/budgets", element: page(BudgetsPage) },
          { path: "hr", element: page(HrOverviewPage) },
          { path: "hr/employees", element: page(EmployeesPage) },
          { path: "hr/employees/:id", element: page(EmployeeProfilePage) },
          { path: "hr/org-chart", element: page(OrgChartPage) },
          { path: "hr/departments", element: page(DepartmentsPage) },
          { path: "hr/attendance", element: page(AttendancePage) },
          { path: "hr/leave", element: page(LeavePage) },
          { path: "hr/payroll", element: page(PayrollPage, EDITORS) },
          { path: "hr/payroll/payslips/:id", element: page(PayslipPage, EDITORS) },
          { path: "hr/recruitment", element: page(RecruitmentPage) },
          { path: "notifications", element: page(NotificationCenterPage) },
          { path: "pricing", element: page(PricingPage) },
          { path: "help", element: page(HelpCenterPage) },
          { path: "search", element: page(SearchResultsPage) },
          { path: "profile", element: page(ProfileTimelinePage) },
          { path: "404", element: page(NotFoundPage) },
          { path: "calendar", element: page(CalendarPage) },
          { path: "chat", element: page(ChatPage) },
          { path: "messages", element: <Navigate to="/chat" replace /> },
          { path: "mail", element: page(MailPage) },
          { path: "tasks", element: page(TasksPage) },
          { path: "fields", element: page(CustomFieldsPage) },
          { path: "ui/elements", element: page(ElementsPage) },
          { path: "ui/overlays", element: page(OverlaysPage) },
          { path: "ui/tables", element: page(TablesPage) },
          { path: "ui/charts", element: page(ChartsPage) },
          { path: "ui/navigation", element: page(NavigationPage) },
          { path: "ui/transfer-list", element: page(TransferListPage) },
          { path: "settings/profile", element: page(ProfilePage) },
          { path: "settings/appearance", element: page(AppearancePage) },
          { path: "settings/notifications", element: page(NotificationsPage) },
          { path: "settings/billing", element: page(BillingPage, ["admin"]) },
          { path: "*", element: page(NotFoundPage) },
        ],
      },
    ],
  },
]);
