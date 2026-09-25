import { sleep } from "@/lib/utils";

/**
 * Web analytics mock data for the Analytics page. Labels are stored as keys,
 * ISO dates, country codes or raw numbers so the UI can localise them.
 */

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(7);

const isoDay = (daysAgo: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
};

/** Last 30 days of traffic. */
export const dailyTraffic = Array.from({ length: 30 }, (_, i) => {
  const daysAgo = 29 - i;
  const date = new Date(isoDay(daysAgo));
  const weekend = date.getDay() === 0 || date.getDay() === 6 ? 0.78 : 1;
  const growth = 1 + i * 0.012;
  const visitors = Math.round((3600 + rand() * 900) * weekend * growth);
  const sessions = Math.round(visitors * (1.22 + rand() * 0.1));
  const pageViews = Math.round(sessions * (2.9 + rand() * 0.6));
  const bounceRate = Math.round((38 + rand() * 9) * 10) / 10;
  return { date: isoDay(daysAgo), visitors, sessions, pageViews, bounceRate };
});

/** Visitors per hour, today vs yesterday. */
export const hourlyTraffic = Array.from({ length: 24 }, (_, hour) => {
  const curve = Math.exp(-((hour - 14) ** 2) / 28) + 0.45 * Math.exp(-((hour - 21) ** 2) / 6) + 0.08;
  return {
    hour,
    today: Math.round(curve * 420 * (0.85 + rand() * 0.3)),
    yesterday: Math.round(curve * 390 * (0.85 + rand() * 0.3)),
  };
});

export const realtime = {
  active: 342,
  perMinute: Array.from({ length: 30 }, () => Math.round(18 + rand() * 22)),
  pages: [
    { path: "/", active: 96 },
    { path: "/products/smart-watch-ultra", active: 61 },
    { path: "/pricing", active: 44 },
    { path: "/blog/remote-work-setup", active: 29 },
    { path: "/checkout", active: 18 },
  ],
  devices: { desktop: 54, mobile: 39, tablet: 7 },
};

export type SessionBucket = "b1" | "b2" | "b3" | "b4" | "b5" | "b6";

export const sessionDuration: { bucket: SessionBucket; sessions: number }[] = [
  { bucket: "b1", sessions: 18200 },
  { bucket: "b2", sessions: 14650 },
  { bucket: "b3", sessions: 16980 },
  { bucket: "b4", sessions: 24310 },
  { bucket: "b5", sessions: 15420 },
  { bucket: "b6", sessions: 6840 },
];

export type RadarMetric = "traffic" | "engagement" | "conversion" | "retention" | "revenue" | "reach";

export const channelRadar: { metric: RadarMetric; current: number; previous: number }[] = [
  { metric: "traffic", current: 86, previous: 72 },
  { metric: "engagement", current: 74, previous: 68 },
  { metric: "conversion", current: 62, previous: 55 },
  { metric: "retention", current: 70, previous: 71 },
  { metric: "revenue", current: 81, previous: 64 },
  { metric: "reach", current: 67, previous: 58 },
];

export type PageKey = "home" | "product" | "pricing" | "blog" | "docs" | "checkout" | "about";

export const topPages: { path: string; page: PageKey; views: number; unique: number; avgTime: number; bounce: number }[] = [
  { path: "/", page: "home", views: 128420, unique: 84210, avgTime: 74, bounce: 36.4 },
  { path: "/products/smart-watch-ultra", page: "product", views: 64310, unique: 41980, avgTime: 162, bounce: 28.1 },
  { path: "/pricing", page: "pricing", views: 48790, unique: 35120, avgTime: 118, bounce: 31.7 },
  { path: "/blog/remote-work-setup", page: "blog", views: 37240, unique: 30110, avgTime: 245, bounce: 52.3 },
  { path: "/docs/getting-started", page: "docs", views: 29860, unique: 18450, avgTime: 312, bounce: 22.9 },
  { path: "/checkout", page: "checkout", views: 18420, unique: 12930, avgTime: 96, bounce: 18.2 },
  { path: "/about", page: "about", views: 9870, unique: 8120, avgTime: 58, bounce: 47.5 },
];

export const referrers = [
  { domain: "google.com", visits: 48210, delta: 9.4 },
  { domain: "facebook.com", visits: 14230, delta: 12.1 },
  { domain: "linkedin.com", visits: 9870, delta: 21.6 },
  { domain: "x.com", visits: 7460, delta: -4.2 },
  { domain: "producthunt.com", visits: 5120, delta: 38.9 },
  { domain: "youtube.com", visits: 4380, delta: 6.3 },
  { domain: "reddit.com", visits: 3290, delta: -1.8 },
];

export const visitorsByCountry = [
  { code: "US", visitors: 38420, delta: 8.2 },
  { code: "AE", visitors: 21960, delta: 17.4 },
  { code: "SA", visitors: 17830, delta: 22.9 },
  { code: "GB", visitors: 12440, delta: 3.1 },
  { code: "IN", visitors: 10280, delta: 11.8 },
  { code: "DE", visitors: 8360, delta: -2.4 },
  { code: "EG", visitors: 6710, delta: 14.6 },
  { code: "FR", visitors: 5020, delta: 1.2 },
];

export const browsers = [
  { name: "Chrome", share: 63.4, color: "var(--chart-1)" },
  { name: "Safari", share: 19.8, color: "var(--chart-3)" },
  { name: "Edge", share: 7.6, color: "var(--chart-4)" },
  { name: "Firefox", share: 4.9, color: "var(--chart-2)" },
  { name: "Samsung Internet", share: 2.7, color: "var(--chart-7)" },
  { name: "other", share: 1.6, color: "var(--chart-5)" },
];

export const operatingSystems = [
  { name: "Windows", share: 38.2, color: "var(--chart-1)" },
  { name: "iOS", share: 24.6, color: "var(--chart-3)" },
  { name: "Android", share: 19.9, color: "var(--chart-4)" },
  { name: "macOS", share: 13.1, color: "var(--chart-2)" },
  { name: "Linux", share: 2.8, color: "var(--chart-7)" },
  { name: "other", share: 1.4, color: "var(--chart-5)" },
];

export const demographics = {
  ages: [
    { range: "18–24", male: 9.8, female: 8.4 },
    { range: "25–34", male: 17.6, female: 15.9 },
    { range: "35–44", male: 12.1, female: 11.3 },
    { range: "45–54", male: 6.9, female: 6.2 },
    { range: "55–64", male: 3.8, female: 3.4 },
    { range: "65+", male: 2.4, female: 2.2 },
  ],
  gender: { male: 52.6, female: 47.4 },
};

/** Weekly cohort retention (% of cohort still active N weeks later). */
export const cohorts = Array.from({ length: 8 }, (_, i) => {
  const weeks = 8 - i;
  const size = Math.round(1800 + rand() * 900);
  const retention = Array.from({ length: weeks }, (_, w) =>
    w === 0 ? 100 : Math.round(100 * Math.pow(0.78 - rand() * 0.04, Math.sqrt(w) * 1.6) * 10) / 10,
  );
  return { start: isoDay((8 - i) * 7), size, retention };
});

export type GoalKey = "signup" | "newsletter" | "purchase" | "demo" | "download";

export const goals: { goal: GoalKey; completions: number; target: number; rate: number; delta: number }[] = [
  { goal: "purchase", completions: 4740, target: 5000, rate: 3.84, delta: 6.1 },
  { goal: "signup", completions: 8920, target: 8000, rate: 7.2, delta: 12.4 },
  { goal: "newsletter", completions: 3410, target: 4500, rate: 2.76, delta: -3.2 },
  { goal: "demo", completions: 612, target: 750, rate: 0.5, delta: 18.7 },
  { goal: "download", completions: 2180, target: 2500, rate: 1.77, delta: 4.9 },
];

export type CampaignChannel = "search" | "social" | "email" | "display" | "video";

export const campaigns: {
  id: string;
  name: string;
  channel: CampaignChannel;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
}[] = [
  { id: "c1", name: "Autumn Sale 2026", channel: "search", spend: 12400, impressions: 842000, clicks: 31240, conversions: 1284, revenue: 68420 },
  { id: "c2", name: "Smart Watch Launch", channel: "social", spend: 9800, impressions: 1240000, clicks: 26810, conversions: 742, revenue: 41280 },
  { id: "c3", name: "Weekly Newsletter", channel: "email", spend: 1200, impressions: 98000, clicks: 12460, conversions: 618, revenue: 22940 },
  { id: "c4", name: "Retargeting — Cart", channel: "display", spend: 5400, impressions: 620000, clicks: 9420, conversions: 486, revenue: 26310 },
  { id: "c5", name: "Home Office Stories", channel: "video", spend: 7600, impressions: 910000, clicks: 11870, conversions: 214, revenue: 9860 },
  { id: "c6", name: "Brand Keywords", channel: "search", spend: 3100, impressions: 214000, clicks: 18920, conversions: 904, revenue: 38470 },
];

export const keywords = [
  { keyword: "smart watch ultra", clicks: 8420, impressions: 96400, position: 2.1, change: 0.4 },
  { keyword: "standing desk electric", clicks: 6130, impressions: 121800, position: 3.8, change: 1.2 },
  { keyword: "noise cancelling headphones", clicks: 5870, impressions: 142300, position: 4.6, change: -0.7 },
  { keyword: "portable ssd 2tb", clicks: 4210, impressions: 58900, position: 1.9, change: 0.2 },
  { keyword: "ergonomic office chair", clicks: 3960, impressions: 88400, position: 5.2, change: -1.1 },
  { keyword: "4k webcam for streaming", clicks: 2740, impressions: 47200, position: 3.3, change: 0.9 },
];

export const satisfaction = {
  nps: 58,
  npsDelta: 4,
  promoters: 67,
  passives: 24,
  detractors: 9,
  csat: 4.6,
  responses: 2184,
  trend: [44, 47, 49, 52, 51, 54, 56, 58],
};

export type VitalKey = "lcp" | "inp" | "cls" | "fcp" | "ttfb";

export const webVitals: {
  key: VitalKey;
  value: number;
  unit: "s" | "ms" | "";
  good: number;
  poor: number;
  distribution: [number, number, number];
}[] = [
  { key: "lcp", value: 2.1, unit: "s", good: 2.5, poor: 4, distribution: [81, 13, 6] },
  { key: "inp", value: 184, unit: "ms", good: 200, poor: 500, distribution: [76, 17, 7] },
  { key: "cls", value: 0.14, unit: "", good: 0.1, poor: 0.25, distribution: [64, 24, 12] },
  { key: "fcp", value: 1.4, unit: "s", good: 1.8, poor: 3, distribution: [85, 11, 4] },
  { key: "ttfb", value: 0.62, unit: "s", good: 0.8, poor: 1.8, distribution: [79, 15, 6] },
];

export const extraKpis = {
  bounceRate: { value: 41.2, delta: -2.8, trend: [46, 45.1, 44.6, 44.9, 43.2, 42.8, 42.1, 41.7, 41.2] },
  pagesPerSession: { value: 3.42, delta: 5.2, trend: [3.02, 3.08, 3.11, 3.18, 3.2, 3.27, 3.31, 3.38, 3.42] },
  newVisitors: { value: 62.8, delta: 3.4, trend: [58, 58.6, 59.4, 60.1, 60.8, 61.2, 61.9, 62.3, 62.8] },
  revenuePerVisitor: { value: 4.39, delta: 7.9, trend: [3.8, 3.86, 3.95, 4.02, 4.1, 4.16, 4.22, 4.31, 4.39] },
};

export async function fetchWebAnalytics() {
  await sleep(350);
  return {
    dailyTraffic,
    hourlyTraffic,
    realtime,
    sessionDuration,
    channelRadar,
    topPages,
    referrers,
    visitorsByCountry,
    browsers,
    operatingSystems,
    demographics,
    cohorts,
    goals,
    campaigns,
    keywords,
    satisfaction,
    webVitals,
    extraKpis,
  };
}

export type WebAnalyticsData = Awaited<ReturnType<typeof fetchWebAnalytics>>;
