import * as React from "react";
import { Archive, CalendarClock, Clock, Flag, MailOpen, Mail, Paperclip, Star, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useT } from "@/i18n";
import type { MailLabel, MailThread } from "@/lib/mock/mail";
import { cn, formatNumber } from "@/lib/utils";
import { LabelChip } from "./label-chip";
import {
  BIDI,
  fileKind,
  formatListTime,
  formatPresetTime,
  isMe,
  lastMessage,
  participants,
  recipientNames,
  snippet,
  threadDate,
} from "./mail-utils";
import { MenuButton } from "./mail-menu";
import { SnoozeMenu } from "./time-menus";

export interface MailListRowProps {
  thread: MailThread;
  labels: MailLabel[];
  hiddenLabelId?: string;
  active: boolean;
  checked: boolean;
  onOpen: () => void;
  onCheckedChange: (checked: boolean, shiftKey: boolean) => void;
  onStar: () => void;
  quickActions: {
    archive?: () => void;
    trash: () => void;
    toggleRead: () => void;
    snooze?: (date: Date) => void;
  };
}

export function MailListRow({
  thread,
  labels,
  hiddenLabelId,
  active,
  checked,
  onOpen,
  onCheckedChange,
  onStar,
  quickActions,
}: MailListRowProps) {
  const t = useT();
  const [snoozeOpen, setSnoozeOpen] = React.useState(false);
  const last = lastMessage(thread);
  const outgoing = thread.folder === "sent" || thread.folder === "scheduled" || thread.folder === "drafts";
  const avatarContact = outgoing ? last.to[0] ?? last.from : [...thread.messages].reverse().find((m) => !isMe(m.from))?.from ?? last.from;
  const attachments = thread.messages.flatMap((m) => m.attachments ?? []);
  const threadLabels = thread.labels
    .filter((id) => id !== hiddenLabelId)
    .map((id) => labels.find((l) => l.id === id))
    .filter((l): l is MailLabel => Boolean(l));

  let sender: React.ReactNode;
  if (thread.folder === "drafts") {
    sender = (
      <>
        <span className="text-destructive">{t("mail.list.draft")}</span>
        {last.to.length > 0 && <span className="text-muted-foreground"> · {recipientNames(last.to, t)}</span>}
      </>
    );
  } else if (outgoing) {
    sender = t("mail.list.to", { names: recipientNames(last.to, t) });
  } else {
    sender = participants(thread, t);
  }

  let time: React.ReactNode = formatListTime(threadDate(thread));
  if (thread.folder === "scheduled" && thread.scheduledFor) {
    time = (
      <span className="inline-flex items-center gap-1 text-info" title={t("mail.list.scheduledFor", { date: formatPresetTime(new Date(thread.scheduledFor)) })}>
        <CalendarClock className="size-3" />
        {formatPresetTime(new Date(thread.scheduledFor))}
      </span>
    );
  } else if (thread.folder === "snoozed" && thread.snoozedUntil) {
    time = (
      <span className="inline-flex items-center gap-1 text-warning" title={t("mail.list.snoozedUntil", { date: formatPresetTime(new Date(thread.snoozedUntil)) })}>
        <Clock className="size-3" />
        {formatPresetTime(new Date(thread.snoozedUntil))}
      </span>
    );
  }

  const senderName = avatarContact.name;

  return (
    <li
      className={cn(
        "group relative flex gap-2.5 border-b border-s-[3px] px-3 py-3 transition-colors sm:gap-3",
        thread.unread ? "border-s-primary" : "border-s-transparent",
        checked ? "bg-primary/[0.12]" : active ? "bg-primary/[0.06]" : "hover:bg-muted/50",
      )}
    >
      <div className="flex shrink-0 flex-col items-center gap-2 pt-0.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked, (e.nativeEvent as MouseEvent).shiftKey)}
          aria-label={t("mail.actions.select", { name: senderName || thread.subject })}
          className="size-4 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="button"
          onClick={onStar}
          aria-pressed={thread.starred}
          aria-label={thread.starred ? t("mail.actions.unstar") : t("mail.actions.star")}
          className={cn(
            "rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            thread.starred ? "text-warning" : "text-muted-foreground/60 hover:text-foreground",
          )}
        >
          <Star className={cn("size-4", thread.starred && "fill-current")} />
        </button>
      </div>

      <Avatar name={avatarContact.name} size="md" className="hidden sm:inline-flex md:hidden xl:inline-flex" />

      <button
        type="button"
        onClick={onOpen}
        aria-current={active ? "true" : undefined}
        className="min-w-0 flex-1 text-start focus-visible:outline-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:rounded-sm focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
      >
        <span className="flex items-center gap-1.5">
          <span
            dir="auto"
            className={cn(
              "min-w-0 truncate text-sm",
              thread.unread ? "font-semibold text-foreground" : "font-medium text-foreground/80",
            )}
          >
            {sender}
          </span>
          {thread.messages.length > 1 && (
            <span className="numeric shrink-0 text-xs text-muted-foreground" aria-label={t("mail.list.threadCount", { count: thread.messages.length })}>
              {formatNumber(thread.messages.length)}
            </span>
          )}
          {thread.important && (
            <Flag className="size-3 shrink-0 fill-warning text-warning" aria-label={t("mail.list.important")} />
          )}
          <span className="ms-auto flex shrink-0 items-center gap-1.5 ps-1 text-xs text-muted-foreground group-has-[:focus-visible]:invisible [@media(hover:hover)]:group-hover:invisible">
            {attachments.length > 0 && <Paperclip className="size-3" aria-label={t("mail.list.attachment")} />}
            <span className={cn("numeric whitespace-nowrap", thread.unread && "font-semibold text-foreground")}>{time}</span>
          </span>
        </span>
        <span
          dir="auto"
          className={cn(
            BIDI,
            "mt-0.5 block truncate text-[13px]",
            thread.unread ? "font-semibold text-foreground" : "text-foreground/90",
          )}
        >
          {thread.subject || t("mail.list.noSubject")}
        </span>
        <span dir="auto" className={cn(BIDI, "mt-0.5 block truncate text-xs text-muted-foreground")}>
          {snippet(last)}
        </span>
        {(attachments.length > 0 || threadLabels.length > 0) && (
          <span className="mt-2 flex items-center gap-1 overflow-hidden">
            {attachments.slice(0, 1).map((a) => {
              const kind = fileKind(a.name);
              return (
                <span
                  key={a.id}
                  className="inline-flex min-w-0 max-w-[10rem] items-center gap-1 rounded-full border bg-card px-2 py-0.5 text-[11px] text-foreground/80"
                >
                  <kind.icon className="size-3 shrink-0" style={{ color: kind.color }} />
                  <span dir="auto" className="truncate">{a.name}</span>
                </span>
              );
            })}
            {attachments.length > 1 && (
              <span className="numeric shrink-0 rounded-full border bg-card px-1.5 py-0.5 text-[11px] text-muted-foreground">
                +{formatNumber(attachments.length - 1)}
              </span>
            )}
            {threadLabels.map((label) => (
              <LabelChip key={label.id} label={label} />
            ))}
          </span>
        )}
      </button>

      <div
        className={cn(
          "absolute end-2 top-2 items-center gap-0.5 rounded-lg border bg-card p-0.5 shadow-sm group-has-[:focus-visible]:flex [@media(hover:hover)]:group-hover:flex",
          snoozeOpen ? "flex" : "hidden",
        )}
      >
        {quickActions.archive && (
          <QuickAction label={t("mail.actions.archive")} onClick={quickActions.archive}>
            <Archive />
          </QuickAction>
        )}
        <QuickAction label={t("mail.actions.delete")} onClick={quickActions.trash}>
          <Trash2 />
        </QuickAction>
        <QuickAction
          label={thread.unread ? t("mail.actions.markRead") : t("mail.actions.markUnread")}
          onClick={quickActions.toggleRead}
        >
          {thread.unread ? <MailOpen /> : <Mail />}
        </QuickAction>
        {quickActions.snooze && (
          <MenuButton
            label={t("mail.actions.snooze")}
            align="end"
            onOpenChange={setSnoozeOpen}
            trigger={({ ref, open, toggle }) => (
              <QuickAction ref={ref} label={t("mail.actions.snooze")} onClick={toggle} expanded={open}>
                <Clock />
              </QuickAction>
            )}
          >
            {(close) => (
              <SnoozeMenu
                onSelect={(date) => {
                  close();
                  quickActions.snooze?.(date);
                }}
              />
            )}
          </MenuButton>
        )}
      </div>
    </li>
  );
}

const QuickAction = React.forwardRef<
  HTMLButtonElement,
  { label: string; onClick: () => void; expanded?: boolean; children: React.ReactNode }
>(({ label, onClick, expanded, children }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
    >
      {children}
    </button>
));
QuickAction.displayName = "QuickAction";
