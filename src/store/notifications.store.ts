import { create } from "zustand";

export type NotificationKind =
  | "newOrder"
  | "newUser"
  | "lowStock"
  | "signIn"
  | "leaveRequest"
  | "invoicePaid"
  | "mention"
  | "expenseSubmitted"
  | "taskAssigned"
  | "systemUpdate";

export type NotificationCategory = "orders" | "people" | "finance" | "mentions" | "system";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  params: Record<string, string | number>;
  timestamp: string;
  to: string;
  read: boolean;
  /** Set once an inline action (approve/decline) has been taken. */
  resolved?: "approved" | "declined";
}

export const KIND_CATEGORY: Record<NotificationKind, NotificationCategory> = {
  newOrder: "orders",
  lowStock: "orders",
  newUser: "people",
  leaveRequest: "people",
  taskAssigned: "people",
  invoicePaid: "finance",
  expenseSubmitted: "finance",
  mention: "mentions",
  signIn: "system",
  systemUpdate: "system",
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const SEED: NotificationItem[] = [
  { id: "n1", kind: "newOrder", params: { number: 10051, name: "Alice Johnson", amount: 649 }, timestamp: minutesAgo(5), to: "/orders/o1", read: false },
  { id: "n9", kind: "mention", params: { name: "Priya Nair", channel: "#product-launch", text: "can you review the pricing table before Friday?" }, timestamp: minutesAgo(12), to: "/chat", read: false },
  { id: "n2", kind: "newUser", params: { name: "Eve Martinez", department: "Engineering" }, timestamp: minutesAgo(25), to: "/users/u5", read: false },
  { id: "n5", kind: "leaveRequest", params: { name: "Aisha Rahman", days: 5, dates: "Oct 12 – Oct 16" }, timestamp: minutesAgo(70), to: "/hr/leave", read: false },
  { id: "n6", kind: "invoicePaid", params: { number: "INV-2026-0146", client: "Globex Inc.", amount: 8424 }, timestamp: minutesAgo(180), to: "/finance/invoices/inv3", read: false },
  { id: "n3", kind: "lowStock", params: { product: "Standing Desk Pro", count: 22 }, timestamp: minutesAgo(240), to: "/products/p5", read: false },
  { id: "n10", kind: "taskAssigned", params: { name: "Daniel Brooks", task: "Optimize table virtualization" }, timestamp: minutesAgo(420), to: "/tasks", read: true },
  { id: "n4", kind: "signIn", params: { device: "Chrome · macOS", location: "San Francisco, CA" }, timestamp: minutesAgo(1440), to: "/settings/profile", read: true },
  { id: "n7", kind: "expenseSubmitted", params: { name: "Carol Davis", merchant: "Delta Air Lines", amount: 642.5 }, timestamp: minutesAgo(1600), to: "/finance/expenses", read: true },
  { id: "n11", kind: "leaveRequest", params: { name: "Carlos Mendez", days: 1, dates: "Oct 5" }, timestamp: minutesAgo(1900), to: "/hr/leave", read: true, resolved: "approved" },
  { id: "n8", kind: "systemUpdate", params: { version: "2.4.0" }, timestamp: minutesAgo(4320), to: "/dashboard", read: true },
  { id: "n12", kind: "mention", params: { name: "Marcus Johnson", channel: "#sales", text: "great work on the Acme demo yesterday!" }, timestamp: minutesAgo(5800), to: "/chat", read: true },
];

interface NotificationsState {
  items: NotificationItem[];
  setRead: (id: string, read: boolean) => void;
  markAllRead: (ids?: string[]) => void;
  remove: (id: string) => void;
  resolve: (id: string, resolved: "approved" | "declined") => void;
}

/** Shared by the navbar dropdown and the notification center so read state stays in sync. */
export const useNotificationsStore = create<NotificationsState>()((set) => ({
  items: SEED,
  setRead: (id, read) => set((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, read } : n)) })),
  markAllRead: (ids) =>
    set((s) => ({ items: s.items.map((n) => (!ids || ids.includes(n.id) ? { ...n, read: true } : n)) })),
  remove: (id) => set((s) => ({ items: s.items.filter((n) => n.id !== id) })),
  resolve: (id, resolved) =>
    set((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, resolved, read: true } : n)) })),
}));
