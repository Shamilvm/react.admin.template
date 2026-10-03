import { sleep } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────

export const INVOICE_STATUSES = ["draft", "sent", "partial", "paid", "overdue", "void"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  address: string;
}

export interface Invoice {
  id: string;
  number: string;
  client: Client;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  /** Fraction, e.g. 0.1 for 10%. */
  taxRate: number;
  discount: number;
  amountPaid: number;
  notes: string;
}

export const EXPENSE_CATEGORIES = [
  "travel",
  "meals",
  "software",
  "office",
  "marketing",
  "utilities",
  "equipment",
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_STATUSES = ["pending", "approved", "rejected", "reimbursed"] as const;
export type ExpenseStatus = (typeof EXPENSE_STATUSES)[number];

export interface Expense {
  id: string;
  merchant: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  submittedBy: string;
  status: ExpenseStatus;
  paymentMethod: string;
  hasReceipt: boolean;
}

export type TransactionType = "credit" | "debit";
export type TransactionStatus = "completed" | "pending" | "failed";

export interface Transaction {
  id: string;
  reference: string;
  date: string;
  description: string;
  account: string;
  category: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
}

export interface BankAccount {
  id: string;
  name: string;
  bank: string;
  last4: string;
  balance: number;
  kind: "checking" | "savings" | "credit";
}

export interface Budget {
  id: string;
  department: string;
  budget: number;
  actual: number;
  /** Monthly spend, Jan → current month. */
  monthly: number[];
}

// ─── Helpers ─────────────────────────────────────────────────────────

export const invoiceSubtotal = (inv: Pick<Invoice, "items">) =>
  inv.items.reduce((sum, i) => sum + i.quantity * i.rate, 0);

export function invoiceTotals(inv: Pick<Invoice, "items" | "taxRate" | "discount" | "amountPaid">) {
  const subtotal = invoiceSubtotal(inv);
  const taxable = Math.max(0, subtotal - inv.discount);
  const tax = taxable * inv.taxRate;
  const total = taxable + tax;
  return { subtotal, tax, total, balance: Math.max(0, total - inv.amountPaid) };
}

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const round2 = (n: number) => Math.round(n * 100) / 100;

// ─── Seed data ───────────────────────────────────────────────────────

export const CLIENTS: Client[] = [
  { id: "c1", name: "Olivia Bennett", company: "Northwind Traders", email: "billing@northwind.com", address: "410 Market St, San Francisco, CA 94111" },
  { id: "c2", name: "Marcus Reed", company: "Acme Corporation", email: "ap@acme.io", address: "77 Industrial Way, Detroit, MI 48201" },
  { id: "c3", name: "Sofia Alvarez", company: "Globex Inc.", email: "finance@globex.com", address: "12 Harbor Blvd, Miami, FL 33131" },
  { id: "c4", name: "Noah Kim", company: "Initech", email: "accounts@initech.co", address: "900 Tech Pkwy, Austin, TX 78701" },
  { id: "c5", name: "Layla Hassan", company: "Umbrella Health", email: "payables@umbrella.health", address: "5 Crescent Rd, Boston, MA 02110" },
  { id: "c6", name: "Ethan Clarke", company: "Stark Logistics", email: "invoices@starklog.com", address: "300 Dock Ave, Seattle, WA 98101" },
  { id: "c7", name: "Amira Saleh", company: "Horizon Media", email: "ops@horizonmedia.ae", address: "Tower B, Dubai Media City, UAE" },
  { id: "c8", name: "Lucas Moreau", company: "Bluebird Studio", email: "hello@bluebird.studio", address: "18 Rue Oberkampf, Paris 75011" },
];

const SERVICES: { description: string; rate: number }[] = [
  { description: "UI/UX design sprint", rate: 2400 },
  { description: "Frontend development (hours)", rate: 95 },
  { description: "Backend API integration (hours)", rate: 110 },
  { description: "Monthly hosting & maintenance", rate: 450 },
  { description: "SEO audit & report", rate: 1200 },
  { description: "Brand identity package", rate: 3200 },
  { description: "QA & accessibility testing (hours)", rate: 75 },
  { description: "Technical consulting (hours)", rate: 150 },
];

const INVOICE_STATUS_CYCLE: InvoiceStatus[] = [
  "paid", "sent", "paid", "overdue", "partial", "paid", "draft", "sent", "paid", "void", "paid", "overdue",
];

function generateInvoices(): Invoice[] {
  return Array.from({ length: 36 }, (_, i) => {
    const issue = new Date(Date.UTC(2026, 8, 28 - i * 5));
    const due = new Date(issue.getTime() + (i % 3 === 0 ? 15 : 30) * 86_400_000);
    const itemCount = (i % 3) + 1;
    const items = Array.from({ length: itemCount }, (_, j) => {
      const svc = SERVICES[(i * 3 + j) % SERVICES.length];
      const hourly = svc.description.includes("hours");
      return {
        id: `li${i}-${j}`,
        description: svc.description,
        quantity: hourly ? 8 + ((i + j) % 5) * 6 : 1 + ((i + j) % 2),
        rate: svc.rate,
      };
    });
    const status = INVOICE_STATUS_CYCLE[i % INVOICE_STATUS_CYCLE.length];
    const base: Invoice = {
      id: `inv${i + 1}`,
      number: `INV-2026-${String(148 - i).padStart(4, "0")}`,
      client: CLIENTS[i % CLIENTS.length],
      issueDate: issue.toISOString().slice(0, 10),
      dueDate: due.toISOString().slice(0, 10),
      status,
      items,
      taxRate: i % 4 === 0 ? 0 : 0.08,
      discount: i % 5 === 0 ? 150 : 0,
      amountPaid: 0,
      notes: "Thank you for your business. Please include the invoice number with your payment.",
    };
    const { total } = invoiceTotals(base);
    base.amountPaid = status === "paid" ? total : status === "partial" ? round2(total * 0.4) : 0;
    return base;
  });
}

const INVOICES = generateInvoices();

const MERCHANTS: { merchant: string; category: ExpenseCategory; description: string; amount: number }[] = [
  { merchant: "Delta Air Lines", category: "travel", description: "Flight to client workshop", amount: 642.5 },
  { merchant: "Figma", category: "software", description: "Annual team seats", amount: 1440 },
  { merchant: "Blue Bottle Coffee", category: "meals", description: "Team offsite coffee", amount: 86.4 },
  { merchant: "Staples", category: "office", description: "Printer paper & supplies", amount: 132.2 },
  { merchant: "Google Ads", category: "marketing", description: "Q3 search campaign", amount: 2350 },
  { merchant: "Comcast Business", category: "utilities", description: "Office internet", amount: 219.99 },
  { merchant: "Apple Store", category: "equipment", description: "MacBook Pro for new hire", amount: 2499 },
  { merchant: "Marriott", category: "travel", description: "Hotel — 3 nights", amount: 738 },
  { merchant: "Uber", category: "travel", description: "Airport transfers", amount: 64.3 },
  { merchant: "Notion", category: "software", description: "Workspace plan", amount: 240 },
  { merchant: "Sweetgreen", category: "meals", description: "Client lunch", amount: 118.75 },
  { merchant: "LinkedIn", category: "marketing", description: "Sponsored hiring post", amount: 499 },
];

const EMPLOYEES = ["Alice Johnson", "Bob Smith", "Carol Davis", "Eve Martinez", "Henry Clark", "Karen Anderson"];

function generateExpenses(): Expense[] {
  return Array.from({ length: 40 }, (_, i) => {
    const m = MERCHANTS[i % MERCHANTS.length];
    const status: ExpenseStatus = i < 6 ? "pending" : EXPENSE_STATUSES[i % EXPENSE_STATUSES.length];
    return {
      id: `exp${i + 1}`,
      merchant: m.merchant,
      description: m.description,
      category: m.category,
      amount: round2(m.amount * (1 + ((i * 7) % 5) / 10)),
      date: iso(2026, 8, 29 - Math.floor(i * 1.6)),
      submittedBy: EMPLOYEES[i % EMPLOYEES.length],
      status,
      paymentMethod: i % 3 === 0 ? "Corporate card *8812" : i % 3 === 1 ? "Personal card" : "Bank transfer",
      hasReceipt: i % 6 !== 4,
    };
  });
}

let EXPENSES = generateExpenses();

export const ACCOUNTS: BankAccount[] = [
  { id: "a1", name: "Operating", bank: "Chase", last4: "4821", balance: 248_390.42, kind: "checking" },
  { id: "a2", name: "Payroll", bank: "Chase", last4: "1190", balance: 86_120.0, kind: "checking" },
  { id: "a3", name: "Reserve", bank: "Wells Fargo", last4: "7735", balance: 410_000.0, kind: "savings" },
  { id: "a4", name: "Corporate card", bank: "Amex", last4: "8812", balance: -12_845.6, kind: "credit" },
];

const TX_TEMPLATES: { description: string; category: string; type: TransactionType; amount: number; account: string }[] = [
  { description: "Payment — Northwind Traders", category: "Sales", type: "credit", amount: 8_450, account: "Operating" },
  { description: "AWS cloud services", category: "Software", type: "debit", amount: 3_214.55, account: "Corporate card" },
  { description: "Payroll run — bi-weekly", category: "Payroll", type: "debit", amount: 64_800, account: "Payroll" },
  { description: "Payment — Acme Corporation", category: "Sales", type: "credit", amount: 12_900, account: "Operating" },
  { description: "Office rent", category: "Rent", type: "debit", amount: 9_500, account: "Operating" },
  { description: "Stripe payout", category: "Sales", type: "credit", amount: 6_732.18, account: "Operating" },
  { description: "Google Workspace", category: "Software", type: "debit", amount: 864, account: "Corporate card" },
  { description: "Transfer to Reserve", category: "Transfer", type: "debit", amount: 20_000, account: "Operating" },
  { description: "Interest earned", category: "Interest", type: "credit", amount: 1_025.4, account: "Reserve" },
  { description: "Payment — Globex Inc.", category: "Sales", type: "credit", amount: 5_600, account: "Operating" },
  { description: "Contractor payment — design", category: "Contractors", type: "debit", amount: 3_800, account: "Operating" },
  { description: "Utilities — electricity", category: "Utilities", type: "debit", amount: 612.3, account: "Operating" },
];

function generateTransactions(): Transaction[] {
  return Array.from({ length: 60 }, (_, i) => {
    const tpl = TX_TEMPLATES[i % TX_TEMPLATES.length];
    const date = new Date(Date.UTC(2026, 8, 29, 16 - (i % 8)) - Math.floor(i / 2) * 86_400_000);
    return {
      id: `tx${i + 1}`,
      reference: `TXN-${(904_311 - i * 137).toString(36).toUpperCase()}`,
      date: date.toISOString(),
      description: tpl.description,
      account: tpl.account,
      category: tpl.category,
      type: tpl.type,
      amount: round2(tpl.amount * (1 + (i % 4) * 0.05)),
      status: i === 1 || i === 9 ? "pending" : i === 17 ? "failed" : "completed",
    };
  });
}

const TRANSACTIONS = generateTransactions();

const BUDGETS: Budget[] = [
  { id: "b1", department: "Engineering", budget: 620_000, actual: 468_300, monthly: [48, 51, 52, 50, 53, 55, 52, 54, 53.3] },
  { id: "b2", department: "Marketing", budget: 240_000, actual: 211_900, monthly: [18, 22, 26, 24, 21, 25, 27, 26, 22.9] },
  { id: "b3", department: "Sales", budget: 310_000, actual: 226_450, monthly: [24, 25, 23, 26, 25, 27, 25, 26, 25.45] },
  { id: "b4", department: "Operations", budget: 180_000, actual: 139_200, monthly: [15, 15, 16, 15, 16, 15, 16, 15, 16.2] },
  { id: "b5", department: "HR", budget: 95_000, actual: 58_400, monthly: [6, 7, 6, 6, 7, 6, 7, 6, 7.4] },
  { id: "b6", department: "Design", budget: 120_000, actual: 128_750, monthly: [12, 13, 14, 15, 14, 15, 15, 16, 14.75] },
];

// ─── Dashboard / reports ─────────────────────────────────────────────

const MONTHS = Array.from({ length: 12 }, (_, i) => iso(2025, 9 + i, 1));

export interface FinanceOverview {
  kpis: Record<"revenue" | "expenses" | "profit" | "cash", { value: number; delta: number; trend: number[] }>;
  cashflow: { month: string; inflow: number; outflow: number; net: number }[];
  expenseBreakdown: { category: ExpenseCategory; value: number }[];
  invoiceSummary: { status: InvoiceStatus; count: number; amount: number }[];
  accounts: BankAccount[];
  upcomingBills: { id: string; vendor: string; dueDate: string; amount: number; category: string }[];
  recentTransactions: Transaction[];
  receivables: { outstanding: number; overdue: number; collectedThisMonth: number; dso: number };
}

export async function fetchFinanceOverview(): Promise<FinanceOverview> {
  await sleep(350);
  const inflow = [182, 176, 201, 214, 198, 226, 241, 233, 258, 271, 264, 289].map((v) => v * 1000);
  const outflow = [141, 150, 148, 162, 171, 158, 176, 181, 179, 188, 192, 196].map((v) => v * 1000);
  const cashflow = MONTHS.map((month, i) => ({ month, inflow: inflow[i], outflow: outflow[i], net: inflow[i] - outflow[i] }));

  const expenseBreakdown = EXPENSE_CATEGORIES.map((category) => ({
    category,
    value: round2(EXPENSES.filter((e) => e.category === category).reduce((s, e) => s + e.amount, 0) * 9),
  })).sort((a, b) => b.value - a.value);

  const invoiceSummary = INVOICE_STATUSES.map((status) => {
    const list = INVOICES.filter((i) => i.status === status);
    return { status, count: list.length, amount: list.reduce((s, i) => s + invoiceTotals(i).total, 0) };
  });

  const open = INVOICES.filter((i) => ["sent", "partial", "overdue"].includes(i.status));
  return {
    kpis: {
      revenue: { value: 289_400, delta: 9.5, trend: inflow.slice(-8) },
      expenses: { value: 196_250, delta: 2.1, trend: outflow.slice(-8) },
      profit: { value: 93_150, delta: 24.8, trend: cashflow.slice(-8).map((c) => c.net) },
      cash: { value: ACCOUNTS.reduce((s, a) => s + a.balance, 0), delta: 4.2, trend: [690, 702, 698, 715, 709, 722, 718, 731].map((v) => v * 1000) },
    },
    cashflow,
    expenseBreakdown,
    invoiceSummary,
    accounts: ACCOUNTS,
    upcomingBills: [
      { id: "bill1", vendor: "WeWork", dueDate: "2026-10-01", amount: 9_500, category: "Rent" },
      { id: "bill2", vendor: "Amazon Web Services", dueDate: "2026-10-03", amount: 3_380, category: "Software" },
      { id: "bill3", vendor: "Gusto", dueDate: "2026-10-05", amount: 65_120, category: "Payroll" },
      { id: "bill4", vendor: "Hiscox Insurance", dueDate: "2026-10-12", amount: 1_240, category: "Insurance" },
      { id: "bill5", vendor: "Comcast Business", dueDate: "2026-10-15", amount: 219.99, category: "Utilities" },
    ],
    recentTransactions: TRANSACTIONS.slice(0, 6),
    receivables: {
      outstanding: open.reduce((s, i) => s + invoiceTotals(i).balance, 0),
      overdue: INVOICES.filter((i) => i.status === "overdue").reduce((s, i) => s + invoiceTotals(i).balance, 0),
      collectedThisMonth: 118_420,
      dso: 34,
    },
  };
}

export interface ReportLine {
  key: string;
  /** Per quarter: Q1–Q3 2026 plus the same period last year for comparison. */
  values: [number, number, number];
  prior: number;
}

export interface FinanceReports {
  quarters: string[];
  pnl: {
    revenue: ReportLine[];
    cogs: ReportLine[];
    opex: ReportLine[];
  };
  cashflow: {
    operating: ReportLine[];
    investing: ReportLine[];
    financing: ReportLine[];
    openingCash: number;
  };
  aging: { client: string; current: number; d30: number; d60: number; d90: number; d90plus: number }[];
}

export async function fetchFinanceReports(): Promise<FinanceReports> {
  await sleep(350);
  return {
    quarters: ["Q1 2026", "Q2 2026", "Q3 2026"],
    pnl: {
      revenue: [
        { key: "services", values: [412_000, 448_500, 486_200], prior: 1_192_000 },
        { key: "subscriptions", values: [138_400, 151_900, 167_300], prior: 372_800 },
        { key: "other", values: [12_300, 9_800, 14_100], prior: 29_600 },
      ],
      cogs: [
        { key: "hosting", values: [41_200, 44_800, 47_900], prior: 118_600 },
        { key: "contractors", values: [96_500, 102_300, 99_800], prior: 268_400 },
      ],
      opex: [
        { key: "salaries", values: [228_000, 234_500, 241_000], prior: 642_000 },
        { key: "rent", values: [28_500, 28_500, 28_500], prior: 81_000 },
        { key: "marketing", values: [52_400, 61_200, 70_300], prior: 142_700 },
        { key: "software", values: [18_900, 19_600, 21_400], prior: 49_300 },
        { key: "travel", values: [9_800, 14_200, 12_600], prior: 31_400 },
        { key: "admin", values: [11_200, 10_900, 12_300], prior: 32_100 },
      ],
    },
    cashflow: {
      openingCash: 612_000,
      operating: [
        { key: "netIncome", values: [168_200, 196_300, 237_800], prior: 426_900 },
        { key: "depreciation", values: [8_400, 8_400, 8_900], prior: 23_600 },
        { key: "receivables", values: [-24_600, 12_100, -31_400], prior: -38_200 },
        { key: "payables", values: [9_300, -6_800, 14_200], prior: 11_500 },
      ],
      investing: [
        { key: "equipment", values: [-32_000, -18_500, -41_200], prior: -76_300 },
        { key: "software", values: [-12_000, -9_000, -15_500], prior: -28_000 },
      ],
      financing: [
        { key: "loanRepayment", values: [-25_000, -25_000, -25_000], prior: -75_000 },
        { key: "dividends", values: [0, -60_000, 0], prior: -50_000 },
      ],
    },
    aging: CLIENTS.slice(0, 7).map((c, i) => ({
      client: c.company,
      current: [12_400, 8_200, 0, 15_800, 4_600, 9_900, 2_100][i],
      d30: [4_200, 0, 6_800, 3_100, 0, 2_400, 0][i],
      d60: [0, 3_900, 2_200, 0, 1_800, 0, 0][i],
      d90: [0, 0, 1_600, 0, 0, 1_200, 0][i],
      d90plus: [0, 0, 0, 2_750, 0, 0, 980][i],
    })),
  };
}

// ─── CRUD ────────────────────────────────────────────────────────────

export async function fetchInvoices(): Promise<Invoice[]> {
  await sleep(350);
  return [...INVOICES];
}

export async function fetchInvoice(id: string): Promise<Invoice | null> {
  await sleep(250);
  return INVOICES.find((i) => i.id === id) ?? null;
}

export type InvoiceInput = Omit<Invoice, "id" | "number" | "amountPaid" | "client"> & { clientId: string };

export async function createInvoice(input: InvoiceInput): Promise<Invoice> {
  await sleep(500);
  const { clientId, ...rest } = input;
  const invoice: Invoice = {
    ...rest,
    id: `inv${Date.now()}`,
    number: `INV-2026-${String(149 + (INVOICES.length - 36)).padStart(4, "0")}`,
    client: CLIENTS.find((c) => c.id === clientId) ?? CLIENTS[0],
    amountPaid: 0,
  };
  INVOICES.unshift(invoice);
  return invoice;
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
  await sleep(350);
  const invoice = INVOICES.find((i) => i.id === id);
  if (!invoice) throw new Error("Invoice not found");
  invoice.status = status;
  if (status === "paid") invoice.amountPaid = invoiceTotals(invoice).total;
  return invoice;
}

export async function fetchExpenses(): Promise<Expense[]> {
  await sleep(350);
  return [...EXPENSES];
}

export type ExpenseInput = Omit<Expense, "id" | "status" | "submittedBy">;

export async function createExpense(input: ExpenseInput, submittedBy: string): Promise<Expense> {
  await sleep(500);
  const expense: Expense = { ...input, id: `exp${Date.now()}`, status: "pending", submittedBy };
  EXPENSES = [expense, ...EXPENSES];
  return expense;
}

export async function updateExpenseStatus(ids: string[], status: ExpenseStatus): Promise<void> {
  await sleep(350);
  EXPENSES = EXPENSES.map((e) => (ids.includes(e.id) ? { ...e, status } : e));
}

export async function fetchTransactions(): Promise<Transaction[]> {
  await sleep(350);
  return [...TRANSACTIONS];
}

export async function fetchBudgets(): Promise<Budget[]> {
  await sleep(300);
  return BUDGETS.map((b) => ({ ...b, monthly: b.monthly.map((v) => v * 1000) }));
}
