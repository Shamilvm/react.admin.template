import {
  LayoutDashboard, BarChart3, Users, Package, ShoppingCart,
  CalendarDays, MessageSquare, Mail, KanbanSquare, CreditCard, Bell, User, Palette, TextCursorInput,
  Landmark, FileText, Receipt, ArrowLeftRight, FileBarChart, Target, Columns2,
  HeartHandshake, Contact, Network, Building2, Clock, Plane, Wallet, BriefcaseBusiness,
  Shapes, PanelsTopLeft, Table2, ChartPie, ListTree, Inbox, BadgeDollarSign, LifeBuoy, SearchCode, UserRound, FileQuestion, ServerCrash, Construction, Hourglass, LogIn, UserPlus, KeyRound, LockKeyhole, ShieldCheck, MailOpen, MailCheck, Lock,
  type LucideIcon,
} from "lucide-react";
import type { TKey } from "@/i18n";

export interface NavItem {
  labelKey: TKey;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: string;
  keywords?: string[];
}

export interface NavSection {
  labelKey: TKey;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    labelKey: "layout.nav.sections.overview",
    items: [
      { labelKey: "layout.nav.dashboard", to: "/dashboard", icon: LayoutDashboard, end: true, keywords: ["home", "overview"] },
      { labelKey: "layout.nav.analytics", to: "/dashboard/analytics", icon: BarChart3, keywords: ["reports", "charts"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.management",
    items: [
      { labelKey: "layout.nav.users", to: "/users", icon: Users, keywords: ["members", "team", "people"] },
      { labelKey: "layout.nav.products", to: "/products", icon: Package, keywords: ["inventory", "catalog"] },
      { labelKey: "layout.nav.orders", to: "/orders", icon: ShoppingCart, badge: "12", keywords: ["sales", "fulfillment"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.finance",
    items: [
      { labelKey: "layout.nav.financeOverview", to: "/finance", icon: Landmark, end: true, keywords: ["finance", "cash", "accounting"] },
      { labelKey: "layout.nav.invoices", to: "/finance/invoices", icon: FileText, badge: "5", keywords: ["billing", "receivables", "clients"] },
      { labelKey: "layout.nav.expenses", to: "/finance/expenses", icon: Receipt, keywords: ["spending", "reimbursement", "receipts"] },
      { labelKey: "layout.nav.transactions", to: "/finance/transactions", icon: ArrowLeftRight, keywords: ["bank", "ledger", "payments"] },
      { labelKey: "layout.nav.reports", to: "/finance/reports", icon: FileBarChart, keywords: ["profit", "loss", "p&l", "cash flow", "aging"] },
      { labelKey: "layout.nav.budgets", to: "/finance/budgets", icon: Target, keywords: ["planning", "forecast", "departments"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.hr",
    items: [
      { labelKey: "layout.nav.hrOverview", to: "/hr", icon: HeartHandshake, end: true, keywords: ["hr", "people", "hrm"] },
      { labelKey: "layout.nav.employees", to: "/hr/employees", icon: Contact, keywords: ["staff", "directory", "team"] },
      { labelKey: "layout.nav.orgChart", to: "/hr/org-chart", icon: Network, keywords: ["hierarchy", "reporting", "structure"] },
      { labelKey: "layout.nav.departments", to: "/hr/departments", icon: Building2, keywords: ["teams", "divisions"] },
      { labelKey: "layout.nav.attendance", to: "/hr/attendance", icon: Clock, keywords: ["check-in", "timesheet", "presence"] },
      { labelKey: "layout.nav.leave", to: "/hr/leave", icon: Plane, badge: "5", keywords: ["vacation", "time off", "pto", "holiday"] },
      { labelKey: "layout.nav.payroll", to: "/hr/payroll", icon: Wallet, keywords: ["salary", "payslip", "wages"] },
      { labelKey: "layout.nav.recruitment", to: "/hr/recruitment", icon: BriefcaseBusiness, keywords: ["hiring", "jobs", "candidates", "ats"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.workspace",
    items: [
      { labelKey: "layout.nav.calendar", to: "/calendar", icon: CalendarDays, keywords: ["events", "schedule"] },
      { labelKey: "layout.nav.chat", to: "/chat", icon: MessageSquare, badge: "7", keywords: ["messages", "conversations", "dm"] },
      { labelKey: "layout.nav.mail", to: "/mail", icon: Mail, badge: "4", keywords: ["email", "inbox", "compose"] },
      { labelKey: "layout.nav.tasks", to: "/tasks", icon: KanbanSquare, keywords: ["kanban", "board", "todo"] },
      { labelKey: "layout.nav.notificationCenter", to: "/notifications", icon: Inbox, keywords: ["alerts", "inbox", "activity", "mentions"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.pages",
    items: [
      { labelKey: "layout.nav.pricing", to: "/pricing", icon: BadgeDollarSign, keywords: ["plans", "subscription", "upgrade"] },
      { labelKey: "layout.nav.help", to: "/help", icon: LifeBuoy, keywords: ["faq", "support", "docs", "knowledge base"] },
      { labelKey: "layout.nav.searchResults", to: "/search?q=alice", icon: SearchCode, keywords: ["find", "results"] },
      { labelKey: "layout.nav.profileTimeline", to: "/profile", icon: UserRound, keywords: ["me", "activity", "timeline"] },
      { labelKey: "layout.nav.notFound", to: "/404", icon: FileQuestion, keywords: ["404", "error", "missing"] },
      { labelKey: "layout.nav.serverError", to: "/500", icon: ServerCrash, keywords: ["500", "error", "crash"] },
      { labelKey: "layout.nav.maintenance", to: "/maintenance", icon: Construction, keywords: ["downtime", "upgrade"] },
      { labelKey: "layout.nav.comingSoon", to: "/coming-soon", icon: Hourglass, keywords: ["launch", "countdown"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.auth",
    items: [
      { labelKey: "layout.nav.signIn", to: "/login?preview", icon: LogIn, keywords: ["login", "auth"] },
      { labelKey: "layout.nav.signUp", to: "/register", icon: UserPlus, keywords: ["register", "create account", "auth"] },
      { labelKey: "layout.nav.forgotPassword", to: "/forgot-password", icon: KeyRound, keywords: ["reset", "auth"] },
      { labelKey: "layout.nav.resetPassword", to: "/reset-password", icon: LockKeyhole, keywords: ["new password", "auth"] },
      { labelKey: "layout.nav.twoFactor", to: "/two-factor", icon: ShieldCheck, keywords: ["2fa", "otp", "mfa", "auth"] },
      { labelKey: "layout.nav.verifyEmail", to: "/verify-email", icon: MailOpen, keywords: ["confirm", "auth"] },
      { labelKey: "layout.nav.emailVerified", to: "/email-verified", icon: MailCheck, keywords: ["success", "auth"] },
      { labelKey: "layout.nav.lockScreen", to: "/lock-screen", icon: Lock, keywords: ["lock", "idle", "auth"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.uiKit",
    items: [
      {
        labelKey: "layout.nav.customFields",
        to: "/fields",
        icon: TextCursorInput,
        keywords: ["form", "inputs", "components", "select", "upload", "date", "slider"],
      },
      { labelKey: "layout.nav.uiElements", to: "/ui/elements", icon: Shapes, keywords: ["buttons", "badges", "avatars", "alerts", "tooltip", "spinner"] },
      { labelKey: "layout.nav.uiOverlays", to: "/ui/overlays", icon: PanelsTopLeft, keywords: ["modal", "dialog", "drawer", "offcanvas", "toast", "popover"] },
      { labelKey: "layout.nav.uiTables", to: "/ui/tables", icon: Table2, keywords: ["table", "grid", "pagination", "datatable"] },
      { labelKey: "layout.nav.uiCharts", to: "/ui/charts", icon: ChartPie, keywords: ["chart", "graph", "donut", "sparkline"] },
      { labelKey: "layout.nav.uiNavigation", to: "/ui/navigation", icon: ListTree, keywords: ["tabs", "stepper", "timeline", "accordion", "breadcrumb", "empty state"] },
      { labelKey: "layout.nav.uiTransferList", to: "/ui/transfer-list", icon: Columns2, keywords: ["transfer", "dual list", "picker", "assign", "permissions", "shuttle"] },
    ],
  },
  {
    labelKey: "layout.nav.sections.settings",
    items: [
      { labelKey: "layout.nav.profile", to: "/settings/profile", icon: User, keywords: ["account", "password"] },
      { labelKey: "layout.nav.appearance", to: "/settings/appearance", icon: Palette, keywords: ["theme", "dark", "palette", "language"] },
      { labelKey: "layout.nav.notifications", to: "/settings/notifications", icon: Bell, keywords: ["alerts", "email"] },
      { labelKey: "layout.nav.billing", to: "/settings/billing", icon: CreditCard, keywords: ["plan", "invoice", "subscription"] },
    ],
  },
];

export interface QuickAction {
  labelKey: TKey;
  to: string;
  keywords?: string[];
}

export const QUICK_ACTIONS: QuickAction[] = [
  { labelKey: "layout.quickActions.createUser", to: "/users/new", keywords: ["add", "invite"] },
  { labelKey: "layout.quickActions.createProduct", to: "/products/new", keywords: ["add", "inventory"] },
  { labelKey: "layout.quickActions.createInvoice", to: "/finance/invoices/new", keywords: ["add", "bill", "finance"] },
  { labelKey: "layout.quickActions.requestLeave", to: "/hr/leave?request=1", keywords: ["vacation", "time off", "pto"] },
];
