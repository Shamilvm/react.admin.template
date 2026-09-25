import { sleep } from "@/lib/utils";

/**
 * Dashboard / analytics mock data. Everything user-facing is stored as keys,
 * ISO dates or raw numbers so the UI can localise it at render time.
 */

const YEAR = 2026;
const month = (m: number) => `${YEAR}-${String(m).padStart(2, "0")}-01`;

export const revenueByMonth = [
  { month: month(1), revenue: 42000, expenses: 28000, profit: 14000 },
  { month: month(2), revenue: 48000, expenses: 31000, profit: 17000 },
  { month: month(3), revenue: 55000, expenses: 33000, profit: 22000 },
  { month: month(4), revenue: 51000, expenses: 30000, profit: 21000 },
  { month: month(5), revenue: 63000, expenses: 38000, profit: 25000 },
  { month: month(6), revenue: 72000, expenses: 41000, profit: 31000 },
  { month: month(7), revenue: 68000, expenses: 39000, profit: 29000 },
  { month: month(8), revenue: 79000, expenses: 44000, profit: 35000 },
  { month: month(9), revenue: 85000, expenses: 47000, profit: 38000 },
];

export const userGrowth = [
  { month: month(1), new: 120, returning: 800, churned: 30 },
  { month: month(2), new: 145, returning: 870, churned: 25 },
  { month: month(3), new: 180, returning: 960, churned: 40 },
  { month: month(4), new: 162, returning: 1020, churned: 28 },
  { month: month(5), new: 210, returning: 1140, churned: 35 },
  { month: month(6), new: 248, returning: 1290, churned: 22 },
  { month: month(7), new: 235, returning: 1380, churned: 31 },
  { month: month(8), new: 290, returning: 1480, churned: 27 },
  { month: month(9), new: 312, returning: 1620, churned: 19 },
];

export type OrderStatusKey = "delivered" | "processing" | "shipped" | "pending" | "cancelled";

export const ordersByStatus: { status: OrderStatusKey; value: number; color: string }[] = [
  { status: "delivered", value: 1080, color: "var(--chart-3)" },
  { status: "processing", value: 625, color: "var(--chart-1)" },
  { status: "shipped", value: 511, color: "var(--chart-4)" },
  { status: "pending", value: 398, color: "var(--chart-2)" },
  { status: "cancelled", value: 227, color: "var(--chart-5)" },
];

export const topProducts = [
  { id: "p3", name: "Smart Watch Ultra", category: "Electronics", sold: 179, revenue: 89420, trend: 12.4 },
  { id: "p1", name: "Pro Headphones X1", category: "Electronics", sold: 215, revenue: 64230, trend: 8.1 },
  { id: "p5", name: "Standing Desk Pro", category: "Furniture", sold: 58, revenue: 51890, trend: -3.2 },
  { id: "p7", name: "Portable SSD 2TB", category: "Storage", sold: 242, revenue: 38450, trend: 5.6 },
  { id: "p6", name: "4K Webcam Studio", category: "Electronics", sold: 105, revenue: 24100, trend: 1.9 },
];

export const kpis = {
  revenue: { value: 564000, delta: 14.2, trend: [42, 48, 55, 51, 63, 72, 68, 79, 85] },
  orders: { value: 2841, delta: 8.6, trend: [210, 240, 280, 270, 310, 340, 360, 390, 420] },
  customers: { value: 12480, delta: 6.3, trend: [800, 870, 960, 1020, 1140, 1290, 1380, 1480, 1620] },
  avgOrderValue: { value: 198, delta: -2.1, trend: [210, 205, 202, 199, 195, 200, 197, 196, 198] },
};

export const today = { revenue: 18420, revenueDelta: 12.5, orders: 94, ordersDelta: 6.2, visitors: 3208, visitorsDelta: -1.4 };

export const monthlyGoal = { target: 100000, achieved: 85000, daysLeft: 4 };

export type TrafficSource = "direct" | "organic" | "social" | "referral" | "email";

export const trafficSources: { source: TrafficSource; visits: number; delta: number; color: string }[] = [
  { source: "organic", visits: 48210, delta: 9.4, color: "var(--chart-1)" },
  { source: "direct", visits: 32640, delta: 4.1, color: "var(--chart-3)" },
  { source: "social", visits: 21980, delta: 15.8, color: "var(--chart-2)" },
  { source: "referral", visits: 12470, delta: -2.6, color: "var(--chart-4)" },
  { source: "email", visits: 8110, delta: 6.9, color: "var(--chart-7)" },
];

export type RegionCode = "us" | "ae" | "gb" | "sa" | "de" | "in";

export const salesByRegion: { code: RegionCode; flag: string; revenue: number; orders: number; delta: number }[] = [
  { code: "us", flag: "🇺🇸", revenue: 186400, orders: 912, delta: 11.2 },
  { code: "ae", flag: "🇦🇪", revenue: 124900, orders: 604, delta: 18.7 },
  { code: "sa", flag: "🇸🇦", revenue: 98300, orders: 487, delta: 22.4 },
  { code: "gb", flag: "🇬🇧", revenue: 71200, orders: 355, delta: 4.3 },
  { code: "de", flag: "🇩🇪", revenue: 49800, orders: 262, delta: -1.8 },
  { code: "in", flag: "🇮🇳", revenue: 33400, orders: 221, delta: 9.9 },
];

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const recentOrders: {
  id: string;
  number: string;
  customer: { name: string; email: string };
  date: string;
  amount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
}[] = [
  { id: "o1", number: "#10051", customer: { name: "Alice Johnson", email: "alice@example.com" }, date: minutesAgo(5), amount: 649, status: "processing" },
  { id: "o2", number: "#10050", customer: { name: "Omar Haddad", email: "omar@example.com" }, date: minutesAgo(42), amount: 1298, status: "pending" },
  { id: "o3", number: "#10049", customer: { name: "Carol Davis", email: "carol@example.com" }, date: minutesAgo(130), amount: 189, status: "shipped" },
  { id: "o4", number: "#10048", customer: { name: "Layla Nasser", email: "layla@example.com" }, date: minutesAgo(260), amount: 899, status: "delivered" },
  { id: "o5", number: "#10047", customer: { name: "Dan Wilson", email: "dan@example.com" }, date: minutesAgo(410), amount: 318, status: "delivered" },
  { id: "o6", number: "#10046", customer: { name: "Eve Martinez", email: "eve@example.com" }, date: minutesAgo(720), amount: 159, status: "cancelled" },
];

/** Deterministic pseudo-random so the heatmap is stable between renders. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** orderHeatmap[day][hour] — day 0 = Monday. */
export const orderHeatmap: number[][] = (() => {
  const rand = seeded(42);
  return Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, hour) => {
      const daytime = Math.exp(-((hour - 14) ** 2) / 30);
      const evening = 0.6 * Math.exp(-((hour - 20) ** 2) / 8);
      const weekend = day >= 5 ? 1.25 : 1;
      return Math.round((daytime + evening) * 22 * weekend * (0.7 + rand() * 0.6));
    }),
  );
})();

export type FunnelStep = "visits" | "views" | "cart" | "checkout" | "purchase";

export const conversionFunnel: { step: FunnelStep; value: number }[] = [
  { step: "visits", value: 123410 },
  { step: "views", value: 71580 },
  { step: "cart", value: 18920 },
  { step: "checkout", value: 8340 },
  { step: "purchase", value: 4740 },
];

export const topPerformers = [
  { id: "u1", name: "Alice Johnson", role: "manager", deals: 48, revenue: 142800, target: 118 },
  { id: "u7", name: "Omar Haddad", role: "editor", deals: 41, revenue: 121300, target: 104 },
  { id: "u3", name: "Carol Davis", role: "editor", deals: 36, revenue: 98700, target: 92 },
  { id: "u9", name: "Layla Nasser", role: "viewer", deals: 29, revenue: 76400, target: 81 },
  { id: "u4", name: "Dan Wilson", role: "editor", deals: 22, revenue: 58200, target: 67 },
] as const;

export type ActivityKind = "orderPlaced" | "userRegistered" | "orderShipped" | "lowStock" | "review";

export const activityFeed: {
  id: string;
  kind: ActivityKind;
  actor: string;
  params: Record<string, string | number>;
  timestamp: string;
}[] = [
  { id: "a1", kind: "orderPlaced", actor: "Alice Johnson", params: { number: 10051, name: "Alice Johnson", amount: 649 }, timestamp: minutesAgo(5) },
  { id: "a2", kind: "userRegistered", actor: "Eve Martinez", params: { name: "Eve Martinez", department: "Engineering" }, timestamp: minutesAgo(25) },
  { id: "a3", kind: "orderShipped", actor: "System", params: { number: 10048, tracking: "1Z999AA10123456784" }, timestamp: minutesAgo(120) },
  { id: "a4", kind: "lowStock", actor: "System", params: { product: "Smart Watch Ultra", count: 5 }, timestamp: minutesAgo(240) },
  { id: "a5", kind: "review", actor: "Bob Smith", params: { product: "Pro Headphones X1", rating: 5, name: "Bob Smith" }, timestamp: minutesAgo(360) },
];

export type UpcomingEvent = "standup" | "launch" | "clientCall" | "report" | "payroll";

const at = (dayOffset: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const upcomingEvents: { id: string; event: UpcomingEvent; start: string; tone: "primary" | "info" | "warning" | "success" | "destructive"; attendees: string[] }[] = [
  { id: "e1", event: "standup", start: at(0, 9, 30), tone: "primary", attendees: ["Alice Johnson", "Bob Smith", "Carol Davis"] },
  { id: "e2", event: "clientCall", start: at(0, 14), tone: "info", attendees: ["Omar Haddad", "Alice Johnson"] },
  { id: "e3", event: "launch", start: at(1, 11), tone: "success", attendees: ["Layla Nasser", "Dan Wilson", "Eve Martinez", "Bob Smith"] },
  { id: "e4", event: "report", start: at(3, 17), tone: "warning", attendees: ["Alice Johnson"] },
  { id: "e5", event: "payroll", start: at(5, 10), tone: "destructive", attendees: [] },
];

export async function fetchAnalytics() {
  await sleep(500);
  return {
    revenueByMonth,
    userGrowth,
    ordersByStatus,
    topProducts,
    kpis,
    today,
    monthlyGoal,
    trafficSources,
    salesByRegion,
    recentOrders,
    orderHeatmap,
    conversionFunnel,
    topPerformers,
    activityFeed,
    upcomingEvents,
  };
}

export type AnalyticsData = Awaited<ReturnType<typeof fetchAnalytics>>;
