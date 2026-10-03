import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BellOff, Check, CheckCheck, Mail, MailOpen, Settings, Trash2, X } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { CATEGORY_DOT, CATEGORY_TONE, KIND_ICONS, categoryOf, describeNotification } from "@/components/layout/notification-content";
import { useT, type TKey } from "@/i18n";
import { cn, formatDate, formatNumber, formatRelativeTime } from "@/lib/utils";
import { useNotificationsStore, type NotificationCategory, type NotificationItem } from "@/store/notifications.store";

type Tab = "all" | "unread";
type Filter = NotificationCategory | "all";
type Group = "today" | "yesterday" | "earlier";

const CATEGORIES: NotificationCategory[] = ["orders", "people", "finance", "mentions", "system"];

function groupOf(timestamp: string): Group {
  const d = new Date(timestamp);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (d >= start) return "today";
  start.setDate(start.getDate() - 1);
  return d >= start ? "yesterday" : "earlier";
}

const needsAction = (n: NotificationItem) => n.kind === "leaveRequest" && !n.resolved;

export default function NotificationCenterPage() {
  const t = useT();
  const { items, markAllRead } = useNotificationsStore();
  const [tab, setTab] = React.useState<Tab>("all");
  const [filter, setFilter] = React.useState<Filter>("all");

  const unread = items.filter((n) => !n.read).length;
  const visible = items.filter(
    (n) => (tab === "all" || !n.read) && (filter === "all" || categoryOf(n) === filter),
  );
  const groups = (["today", "yesterday", "earlier"] as Group[])
    .map((g) => ({ group: g, list: visible.filter((n) => groupOf(n.timestamp) === g) }))
    .filter((g) => g.list.length);

  const countFor = (c: Filter) => items.filter((n) => !n.read && (c === "all" || categoryOf(n) === c)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("layout.notifications.center.title")}
        description={t("layout.notifications.center.description")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/settings/notifications" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <Settings /> {t("layout.notifications.settings")}
            </Link>
            <Button size="sm" disabled={!unread} onClick={() => markAllRead(visible.map((n) => n.id))}>
              <CheckCheck /> {t("layout.notifications.markAllRead")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
            {[
              { label: t("layout.notifications.center.summary.unread"), value: unread, tone: "text-primary" },
              { label: t("layout.notifications.center.summary.today"), value: items.filter((n) => groupOf(n.timestamp) === "today").length, tone: "" },
              { label: t("layout.notifications.center.summary.actions"), value: items.filter(needsAction).length, tone: "text-warning" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border bg-card p-3 shadow-card lg:flex lg:items-center lg:justify-between">
                <p className="truncate text-xs text-muted-foreground">{s.label}</p>
                <p className={cn("numeric text-xl font-bold lg:text-lg", s.tone)}>{formatNumber(s.value)}</p>
              </div>
            ))}
          </div>

          <nav
            aria-label={t("layout.notifications.center.categories.all")}
            className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
          >
            {(["all", ...CATEGORIES] as Filter[]).map((c) => {
              const active = filter === c;
              const count = countFor(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={active}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors lg:border-transparent",
                    active ? "border-primary/30 bg-primary/10 font-medium text-primary" : "bg-card hover:bg-muted lg:bg-transparent",
                  )}
                >
                  {c !== "all" && <span className={cn("size-2 rounded-full", CATEGORY_DOT[c])} />}
                  <span className="flex-1 text-start">{t(`layout.notifications.center.categories.${c}` as TKey)}</span>
                  {count > 0 && (
                    <span className="rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">{count}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-4">
          <Tabs
            tabs={[
              { id: "all", label: t("layout.notifications.center.tabs.all") },
              {
                id: "unread",
                label: t("layout.notifications.center.tabs.unread"),
                badge: unread ? <span className="rounded-full bg-primary/15 px-1.5 text-xs text-primary">{unread}</span> : undefined,
              },
            ]}
            active={tab}
            onChange={(v) => setTab(v as Tab)}
          />

          {groups.length === 0 ? (
            <Card>
              <EmptyState
                icon={<BellOff />}
                title={t("layout.notifications.center.emptyTitle")}
                description={t("layout.notifications.center.emptyBody")}
              />
            </Card>
          ) : (
            groups.map(({ group, list }) => (
              <section key={group}>
                <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t(`layout.notifications.center.groups.${group}`)}
                </h2>
                <Card className="divide-y overflow-hidden">
                  {list.map((n) => (
                    <NotificationRow key={n.id} item={n} />
                  ))}
                </Card>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function NotificationRow({ item }: { item: NotificationItem }) {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setRead, remove, resolve } = useNotificationsStore();
  const { title, body } = describeNotification(t, item);
  const category = categoryOf(item);
  const open = () => {
    setRead(item.id, true);
    navigate(item.to);
  };

  const action = (() => {
    if (item.kind === "leaveRequest") {
      if (item.resolved)
        return (
          <StatusBadge tone={item.resolved === "approved" ? "success" : "destructive"}>
            {t(`layout.notifications.center.${item.resolved}`)}
          </StatusBadge>
        );
      return (
        <div className="flex gap-2">
          <Button size="sm" variant="success" onClick={() => resolve(item.id, "approved")}>
            <Check /> {t("layout.notifications.center.approve")}
          </Button>
          <Button size="sm" variant="outline" onClick={() => resolve(item.id, "declined")}>
            <X /> {t("layout.notifications.center.decline")}
          </Button>
        </div>
      );
    }
    const label: Partial<Record<NotificationItem["kind"], TKey>> = {
      invoicePaid: "layout.notifications.center.viewInvoice",
      mention: "layout.notifications.center.reply",
      expenseSubmitted: "layout.notifications.center.review",
    };
    const key = label[item.kind];
    return key ? (
      <Button size="sm" variant="outline" onClick={open}>
        {t(key)}
      </Button>
    ) : null;
  })();

  return (
    <article className={cn("group relative flex gap-3 p-4 transition-colors hover:bg-muted/40", !item.read && "bg-primary/[0.03]")}>
      {!item.read && <span className="absolute inset-y-0 start-0 w-0.5 bg-primary" aria-hidden="true" />}
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full [&_svg]:size-[18px]", CATEGORY_TONE[category])}>
        {KIND_ICONS[item.kind]}
      </span>
      <div className="min-w-0 flex-1">
        <button type="button" onClick={open} className="block w-full text-start">
          <span className="flex items-start justify-between gap-3">
            <span className={cn("text-sm", item.read ? "font-medium" : "font-semibold")}>{title}</span>
            <time
              dateTime={item.timestamp}
              title={formatDate(item.timestamp, { dateStyle: "medium", timeStyle: "short" })}
              className="shrink-0 text-xs text-muted-foreground"
            >
              {formatRelativeTime(item.timestamp)}
            </time>
          </span>
          {item.kind === "mention" ? (
            <span className="mt-1.5 block rounded-lg border-s-2 border-warning/60 bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
              “{body}”
            </span>
          ) : (
            <span className="mt-0.5 block text-sm text-muted-foreground">{body}</span>
          )}
        </button>
        {action && <div className="mt-3">{action}</div>}
      </div>
      <div className="flex shrink-0 items-start gap-1">
        {!item.read && <span className="mt-2 size-2 rounded-full bg-primary" aria-label={t("layout.notifications.center.tabs.unread")} />}
        <RowActions
          actions={[
            item.read
              ? { label: t("layout.notifications.center.markUnread"), icon: <Mail className="size-3.5" />, onClick: () => setRead(item.id, false) }
              : { label: t("layout.notifications.center.markRead"), icon: <MailOpen className="size-3.5" />, onClick: () => setRead(item.id, true) },
            {
              label: t("layout.notifications.center.delete"),
              icon: <Trash2 className="size-3.5" />,
              tone: "destructive",
              onClick: () => {
                remove(item.id);
                toast({ title: t("layout.notifications.center.deleted"), description: title });
              },
            },
          ]}
        />
      </div>
    </article>
  );
}
