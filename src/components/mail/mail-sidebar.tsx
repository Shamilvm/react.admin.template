import * as React from "react";
import {
  Archive,
  CalendarClock,
  Clock,
  FileText,
  HardDrive,
  Inbox,
  OctagonAlert,
  Pencil,
  Plus,
  Send,
  Star,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import { MAIL_FOLDERS, STORAGE, type MailFolderView, type MailThread } from "@/lib/mock/mail";
import { cn, formatNumber } from "@/lib/utils";
import { LabelDot } from "./label-chip";
import { formatGb, labelName, isTrashOrSpam, type MailView } from "./mail-utils";
import { useMailStore } from "./mail-store";

export const FOLDER_ICONS: Record<MailFolderView, LucideIcon> = {
  inbox: Inbox,
  starred: Star,
  snoozed: Clock,
  sent: Send,
  drafts: FileText,
  scheduled: CalendarClock,
  spam: OctagonAlert,
  trash: Trash2,
  archive: Archive,
};

function folderCount(threads: MailThread[], folder: MailFolderView): { value: number; strong: boolean } {
  switch (folder) {
    case "inbox":
    case "spam":
      return { value: threads.filter((t) => t.folder === folder && t.unread).length, strong: true };
    case "snoozed":
    case "drafts":
    case "scheduled":
      return { value: threads.filter((t) => t.folder === folder).length, strong: false };
    default:
      return { value: 0, strong: false };
  }
}

export interface MailSidebarProps {
  view: MailView;
  onSelect: (view: MailView) => void;
  onCompose: () => void;
  onCreateLabel: () => void;
  compact?: boolean;
  className?: string;
}

export function MailSidebar({ view, onSelect, onCompose, onCreateLabel, compact, className }: MailSidebarProps) {
  const t = useT();
  const threads = useMailStore((s) => s.threads);
  const labels = useMailStore((s) => s.labels);
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const pct = (STORAGE.usedGb / STORAGE.totalGb) * 100;

  const item = (
    key: MailView,
    label: string,
    icon: React.ReactNode,
    count: { value: number; strong: boolean },
  ) => {
    const active = view === key;
    return (
      <li key={key}>
        <button
          type="button"
          onClick={() => onSelect(key)}
          aria-current={active ? "page" : undefined}
          title={compact ? label : undefined}
          aria-label={
            count.value ? `${label}, ${t("mail.sidebar.unread", { count: count.value })}` : undefined
          }
          className={cn(
            "group relative flex w-full items-center gap-3 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            compact ? "size-10 justify-center" : "h-9 px-3",
            active
              ? "bg-primary/10 font-semibold text-primary"
              : "text-foreground/80 hover:bg-accent hover:text-foreground",
          )}
        >
          <span className={cn("[&_svg]:size-4", !active && "text-muted-foreground group-hover:text-foreground")}>
            {icon}
          </span>
          {!compact && <span className="min-w-0 flex-1 truncate text-start">{label}</span>}
          {count.value > 0 &&
            (compact ? (
              <span className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground numeric">
                {count.value > 99 ? "99+" : count.value}
              </span>
            ) : (
              <span
                className={cn(
                  "numeric text-xs",
                  count.strong ? "font-semibold text-foreground" : "text-muted-foreground",
                  active && "text-primary",
                )}
              >
                {formatNumber(count.value)}
              </span>
            ))}
        </button>
      </li>
    );
  };

  return (
    <nav
      aria-label={t("mail.sidebar.navigation")}
      className={cn("flex h-full min-h-0 flex-col", compact ? "items-center" : "", className)}
    >
      <div className={cn(compact ? "p-2.5" : "p-3")}>
        {compact ? (
          <Button size="icon" onClick={onCompose} aria-label={t("mail.compose")} title={t("mail.compose")} className="size-10 rounded-xl">
            <Pencil />
          </Button>
        ) : (
          <Button onClick={onCompose} className="h-11 w-full justify-start gap-3 rounded-xl px-4 text-sm font-semibold shadow-md">
            <Pencil />
            {t("mail.compose")}
          </Button>
        )}
      </div>

      <div className={cn("scrollbar-slim min-h-0 flex-1 overflow-y-auto pb-3", compact ? "px-2.5" : "px-3")}>
        <ul className="space-y-0.5">
          {MAIL_FOLDERS.map((folder) => {
            const Icon = FOLDER_ICONS[folder];
            return item(folder, t(`mail.folders.${folder}`), <Icon />, folderCount(threads, folder));
          })}
        </ul>

        <div className={cn("mt-5", compact && "border-t pt-3")}>
          {!compact && (
            <div className="mb-1 flex items-center justify-between px-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("mail.labels.title")}
              </h3>
              <button
                type="button"
                onClick={onCreateLabel}
                className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label={t("mail.labels.create")}
                title={t("mail.labels.create")}
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          )}
          <ul className="space-y-0.5">
            {labels.map((label) =>
              item(`label:${label.id}`, labelName(label, t), <LabelDot color={label.color} className="block" />, {
                value: threads.filter((th) => th.labels.includes(label.id) && th.unread && !isTrashOrSpam(th)).length,
                strong: false,
              }),
            )}
          </ul>
          {!compact && (
            <button
              type="button"
              onClick={onCreateLabel}
              className="mt-1 flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Plus className="size-4" />
              {t("mail.labels.create")}
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <div className="border-t p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium">
            <HardDrive className="size-3.5 text-muted-foreground" />
            {t("mail.sidebar.storage")}
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-valuenow={STORAGE.usedGb}
            aria-valuemin={0}
            aria-valuemax={STORAGE.totalGb}
            aria-label={t("mail.sidebar.storage")}
          >
            <div
              className={cn("h-full rounded-full", pct > 85 ? "bg-destructive" : pct > 70 ? "bg-warning" : "bg-primary")}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="numeric mt-1.5 text-[11px] text-muted-foreground">
            {t("mail.sidebar.storageUsed", { used: formatGb(STORAGE.usedGb), total: formatGb(STORAGE.totalGb) })}
          </p>
          <button
            type="button"
            onClick={() =>
              showSnackbar({ message: t("mail.feedback.notAvailable", { feature: t("mail.sidebar.manageStorage") }) })
            }
            className="mt-1 text-[11px] font-medium text-primary hover:underline"
          >
            {t("mail.sidebar.manageStorage")}
          </button>
        </div>
      )}
    </nav>
  );
}
