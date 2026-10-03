import * as React from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatRelativeTime } from "@/lib/utils";
import { useT } from "@/i18n";
import { useNotificationsStore } from "@/store/notifications.store";
import { CATEGORY_TONE, KIND_ICONS, categoryOf, describeNotification } from "./notification-content";

export function NotificationsMenu() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const items = useNotificationsStore((s) => s.items).slice(0, 6);
  const allUnread = useNotificationsStore((s) => s.items.filter((n) => !n.read).length);
  const setRead = useNotificationsStore((s) => s.setRead);
  const markAllRead = useNotificationsStore((s) => s.markAllRead);
  const ref = React.useRef<HTMLDivElement>(null);
  const unread = allUnread;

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

  const markRead = (id: string) => setRead(id, true);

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
              onClick={() => markAllRead()}
            >
              <CheckCheck className="size-3.5" />
              {t("layout.notifications.markAllRead")}
            </Button>
          </div>
          <ul className="scrollbar-slim max-h-[60vh] divide-y overflow-y-auto">
            {items.map((n) => {
              const { title, body } = describeNotification(t, n);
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
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4", CATEGORY_TONE[categoryOf(n)])}>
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
          <div className="grid grid-cols-2 gap-1 border-t p-2">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-center text-xs font-medium text-primary hover:bg-muted"
            >
              {t("layout.notifications.viewAll")}
            </Link>
            <Link
              to="/settings/notifications"
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-center text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {t("layout.notifications.settings")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
