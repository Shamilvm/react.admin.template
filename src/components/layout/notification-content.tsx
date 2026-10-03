import type * as React from "react";
import {
  AtSign, BadgeDollarSign, ClipboardList, Package, Plane, Receipt, ShieldAlert, ShoppingCart, Sparkles, UserPlus,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { TFunction } from "@/i18n";
import { KIND_CATEGORY, type NotificationCategory, type NotificationItem, type NotificationKind } from "@/store/notifications.store";

export const KIND_ICONS: Record<NotificationKind, React.ReactNode> = {
  newOrder: <ShoppingCart />,
  newUser: <UserPlus />,
  lowStock: <Package />,
  signIn: <ShieldAlert />,
  leaveRequest: <Plane />,
  invoicePaid: <BadgeDollarSign />,
  mention: <AtSign />,
  expenseSubmitted: <Receipt />,
  taskAssigned: <ClipboardList />,
  systemUpdate: <Sparkles />,
};

/** Icon chip colour per category. */
export const CATEGORY_TONE: Record<NotificationCategory, string> = {
  orders: "bg-info/10 text-info",
  people: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  finance: "bg-success/10 text-success",
  mentions: "bg-warning/10 text-warning",
  system: "bg-muted text-muted-foreground",
};

export const CATEGORY_DOT: Record<NotificationCategory, string> = {
  orders: "bg-info",
  people: "bg-violet-500",
  finance: "bg-success",
  mentions: "bg-warning",
  system: "bg-muted-foreground",
};

export const categoryOf = (n: NotificationItem) => KIND_CATEGORY[n.kind];

export function describeNotification(t: TFunction, n: NotificationItem): { title: string; body: string } {
  const p = n.params;
  const k = "layout.notifications.items";
  switch (n.kind) {
    case "newOrder":
      return {
        title: t(`${k}.newOrderTitle`, p),
        body: t(`${k}.newOrderBody`, { ...p, amount: formatCurrency(Number(p.amount)) }),
      };
    case "newUser":
      return { title: t(`${k}.newUserTitle`), body: t(`${k}.newUserBody`, p) };
    case "lowStock":
      return { title: t(`${k}.lowStockTitle`), body: t(`${k}.lowStockBody`, p) };
    case "signIn":
      return { title: t(`${k}.signInTitle`), body: t(`${k}.signInBody`, p) };
    case "leaveRequest":
      return { title: t(`${k}.leaveTitle`, p), body: t(`${k}.leaveBody`, { count: Number(p.days), dates: p.dates }) };
    case "invoicePaid":
      return {
        title: t(`${k}.invoicePaidTitle`, p),
        body: t(`${k}.invoicePaidBody`, { ...p, amount: formatCurrency(Number(p.amount), "USD", 2) }),
      };
    case "mention":
      return { title: t(`${k}.mentionTitle`, p), body: String(p.text) };
    case "expenseSubmitted":
      return {
        title: t(`${k}.expenseTitle`),
        body: t(`${k}.expenseBody`, { ...p, amount: formatCurrency(Number(p.amount), "USD", 2) }),
      };
    case "taskAssigned":
      return { title: t(`${k}.taskTitle`), body: t(`${k}.taskBody`, p) };
    case "systemUpdate":
      return { title: t(`${k}.updateTitle`, p), body: t(`${k}.updateBody`) };
  }
}
