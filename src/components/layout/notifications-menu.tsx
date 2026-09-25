import * as React from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Package, ShoppingCart, UserPlus, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency, formatRelativeTime } from "@/lib/utils";
import { useT, type TFunction } from "@/i18n";

type NotificationKind = "newOrder" | "newUser" | "lowStock" | "signIn";

interface NotificationItem {
  id: string;
  kind: NotificationKind;
  params: Record<string, string | number>;
  timestamp: string;
  to: string;
  read: boolean;
}

const KIND_ICONS: Record<NotificationKind, React.ReactNode> = {
  newOrder: <ShoppingCart />,
  newUser: <UserPlus />,
  lowStock: <Package />,
  signIn: <ShieldAlert />,
};

function describe(t: TFunction, n: NotificationItem) {
  const p = n.params;
  switch (n.kind) {
    case "newOrder":
      return {
        title: t("layout.notifications.items.newOrderTitle", p),
        body: t("layout.notifications.items.newOrderBody", { ...p, amount: formatCurrency(Number(p.amount)) }),
      };
    case "newUser":
      return { title: t("layout.notifications.items.newUserTitle"), body: t("layout.notifications.items.newUserBody", p) };
    case "lowStock":
      return { title: t("layout.notifications.items.lowStockTitle"), body: t("layout.notifications.items.lowStockBody", p) };
    case "signIn":
      return { title: t("layout.notifications.items.signInTitle"), body: t("layout.notifications.items.signInBody", p) };
  }
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", kind: "newOrder", params: { number: 10051, name: "Alice Johnson", amount: 649 }, timestamp: minutesAgo(5), to: "/orders/o1", read: false },
  { id: "n2", kind: "newUser", params: { name: "Eve Martinez", department: "Engineering" }, timestamp: minutesAgo(25), to: "/users/u5", read: false },
  { id: "n3", kind: "lowStock", params: { product: "Standing Desk Pro", count: 22 }, timestamp: minutesAgo(240), to: "/products/p5", read: false },
  { id: "n4", kind: "signIn", params: { device: "Chrome · macOS", location: "San Francisco, CA" }, timestamp: minutesAgo(1440), to: "/settings/profile", read: true },
];

export function NotificationsMenu() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState(INITIAL_NOTIFICATIONS);
  const ref = React.useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read).length;

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const markRead = (id: string) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  return (
    <div ref={ref} className="sm:relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative size-9 sm:size-8"
        onClick={() => setOpen((o) => !o)}
        aria-label={
          unread
            ? t("layout.notifications.ariaWithUnread", { count: unread })
            : t("layout.notifications.title")
        }
        aria-expanded={open}
      >
        <Bell />
        {unread > 0 && (
          <span className="absolute end-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-card" />
        )}
      </Button>

      {open && (
        <div className="fixed inset-x-2 top-16 z-50 overflow-hidden rounded-lg border bg-popover shadow-overlay animate-fade-in sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div>
              <p className="text-sm font-semibold">{t("layout.notifications.title")}</p>
              <p className="text-xs text-muted-foreground">
                {unread
                  ? t("layout.notifications.unread", { count: unread })
                  : t("layout.notifications.allCaughtUp")}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={!unread}
              onClick={() => setItems((prev) => prev.map((n) => ({ ...n, read: true })))}
            >
              <CheckCheck className="size-3.5" />
              {t("layout.notifications.markAllRead")}
            </Button>
          </div>
          <ul className="scrollbar-slim max-h-[60vh] divide-y overflow-y-auto">
            {items.map((n) => {
              const { title, body } = describe(t, n);
              return (
              <li key={n.id}>
                <Link
                  to={n.to}
                  onClick={() => {
                    markRead(n.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60",
                    !n.read && "bg-accent/40",
                  )}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-4">
                    {KIND_ICONS[n.kind]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{title}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatRelativeTime(n.timestamp)}
                      </span>
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {body}
                    </span>
                  </span>
                  {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                </Link>
              </li>
              );
            })}
          </ul>
          <div className="border-t p-2">
            <Link
              to="/settings/notifications"
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-center text-xs font-medium text-primary hover:bg-muted"
            >
              {t("layout.notifications.settings")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
