import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Ban,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  EllipsisVertical,
  Filter,
  Flag,
  FolderInput,
  Inbox,
  Mail,
  MailCheck,
  OctagonAlert,
  Pencil,
  Printer,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PopoverItem, PopoverSeparator } from "@/components/ui/popover";
import { useT, type TKey } from "@/i18n";
import type { MailFolder, MailThread } from "@/lib/mock/mail";
import { cn, formatNumber } from "@/lib/utils";
import { LabelChip } from "./label-chip";
import { LabelMenu } from "./label-menu";
import { IconButton, MenuButton } from "./mail-menu";
import { FOLDER_ICONS } from "./mail-sidebar";
import { useMailStore } from "./mail-store";
import { BIDI, formatPresetTime, isMe, lastMessage } from "./mail-utils";
import { REPLY_ICONS, ReplyComposer, replyIconClass, replyRecipients, type ReplyMode, type ReplyState } from "./reply-composer";
import { CollapsedMessage, ExpandedMessage } from "./thread-message";
import { SnoozeMenu } from "./time-menus";
import type { MailActions } from "./use-mail-actions";

const SMART_REPLIES: TKey[] = ["mail.reader.smart.thanks", "mail.reader.smart.look", "mail.reader.smart.reschedule"];

export interface MailReaderProps {
  thread: MailThread | null;
  position: { index: number; total: number } | null;
  onPrev?: () => void;
  onNext?: () => void;
  onBack: () => void;
  onAct: (fn: (ids: string[]) => void, after?: "next" | "close" | "stay") => void;
  onDeleteForever: (ids: string[]) => void;
  onCreateLabel: () => void;
  onEditDraft: (thread: MailThread) => void;
  actions: MailActions;
  reply: ReplyState | null;
  onReply: (mode: ReplyMode, text?: string) => void;
  onReplyClose: () => void;
  className?: string;
}

export function MailReader(props: MailReaderProps) {
  const { thread, className } = props;
  const t = useT();
  const inboxUnread = useMailStore((s) => s.threads.filter((th) => th.folder === "inbox" && th.unread).length);

  return (
    <section aria-label={t("mail.reader.toolbar")} className={cn("flex min-h-0 min-w-0 flex-col bg-background", className)}>
      {thread ? (
        <ReaderContent key={thread.id} {...props} thread={thread} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center p-6">
          <EmptyState
            icon={<Mail />}
            title={t("mail.empty.reader")}
            description={t("mail.empty.readerDescription")}
          />
          {inboxUnread > 0 && (
            <p className="numeric -mt-6 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {t("mail.empty.readerUnread", { count: inboxUnread })}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function ReaderContent({
  thread,
  position,
  onPrev,
  onNext,
  onBack,
  onAct,
  onDeleteForever,
  onCreateLabel,
  onEditDraft,
  actions,
  reply,
  onReply,
  onReplyClose,
}: MailReaderProps & { thread: MailThread }) {
  const t = useT();
  const labels = useMailStore((s) => s.labels);
  const rsvp = useMailStore((s) => s.rsvp);
  const update = useMailStore((s) => s.update);
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const [expanded, setExpanded] = React.useState(() => new Set([lastMessage(thread).id]));
  const [showAll, setShowAll] = React.useState(false);
  const ids = [thread.id];
  const folder = thread.folder;
  const last = lastMessage(thread);
  const lastFrom = [...thread.messages].reverse().find((m) => !isMe(m.from));
  const threadLabels = thread.labels.map((id) => labels.find((l) => l.id === id)).filter((l) => l !== undefined);
  const canReply = folder !== "drafts" && folder !== "scheduled" && folder !== "spam";
  const canSnooze = folder !== "trash" && folder !== "spam" && folder !== "drafts" && folder !== "scheduled";
  const hasCc = replyRecipients(thread, "replyAll").cc.length > 0;

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const notAvailable = (feature: string) => showSnackbar({ message: t("mail.feedback.notAvailable", { feature }) });

  const moveTo = (target: MailFolder) => {
    const map: Partial<Record<MailFolder, (ids: string[]) => void>> = {
      inbox: actions.moveToInbox,
      archive: actions.archive,
      spam: actions.spam,
      trash: actions.trash,
    };
    const fn = map[target];
    if (fn) onAct(fn);
  };

  const messages = thread.messages;
  const collapseMiddle = messages.length >= 4 && !showAll;
  const hiddenCount = messages.length - 3;

  const renderMessage = (m: (typeof messages)[number]) =>
    expanded.has(m.id) ? (
      <ExpandedMessage
        key={m.id}
        message={m}
        thread={thread}
        collapsible={m.id !== last.id}
        onCollapse={() => toggle(m.id)}
        onReply={(mode) => onReply(mode)}
        onStar={() => actions.setStarred(ids, !thread.starred)}
        onRsvp={(r) => {
          rsvp(thread.id, m.id, r);
          if (m.invite) showSnackbar({ message: t("mail.invite.rsvpSent", { name: m.invite.organizer.name }) });
        }}
      />
    ) : (
      <CollapsedMessage key={m.id} message={m} onExpand={() => toggle(m.id)} />
    );

  const banner = (() => {
    if (folder === "spam")
      return {
        tone: "border-destructive/20 bg-destructive/5 text-destructive",
        icon: <OctagonAlert />,
        text: t("mail.reader.spamBanner"),
        action: { label: t("mail.actions.notSpam"), run: () => onAct(actions.notSpam) },
      };
    if (folder === "trash")
      return {
        tone: "border-border bg-muted/50 text-muted-foreground",
        icon: <Trash2 />,
        text: t("mail.reader.trashBanner"),
        action: { label: t("mail.actions.restore"), run: () => onAct(actions.restore) },
      };
    if (folder === "snoozed" && thread.snoozedUntil)
      return {
        tone: "border-warning/20 bg-warning/5 text-warning",
        icon: <Clock />,
        text: t("mail.reader.snoozedBanner", { date: formatPresetTime(new Date(thread.snoozedUntil)) }),
        action: { label: t("mail.actions.unsnooze"), run: () => onAct(actions.unsnooze) },
      };
    if (folder === "scheduled" && thread.scheduledFor)
      return {
        tone: "border-info/20 bg-info/5 text-info",
        icon: <CalendarClock />,
        text: t("mail.reader.scheduledBanner", { date: formatPresetTime(new Date(thread.scheduledFor)) }),
        action: {
          label: t("mail.reader.cancelSend"),
          run: () =>
            onAct(() => {
              update(ids, { folder: "drafts", scheduledFor: undefined });
              showSnackbar({ message: t("mail.reader.sendCancelled") });
            }),
        },
      };
    if (folder === "drafts")
      return {
        tone: "border-border bg-muted/50 text-muted-foreground",
        icon: <Pencil />,
        text: t("mail.list.draft"),
        action: { label: t("mail.reader.editDraft"), run: () => onEditDraft(thread) },
      };
    return null;
  })();

  return (
    <>
      <div role="toolbar" aria-label={t("mail.reader.toolbar")} className="flex h-12 shrink-0 items-center gap-0.5 border-b bg-card px-2">
        <IconButton label={t("mail.actions.back")} onClick={onBack} className="md:hidden">
          <ArrowLeft />
        </IconButton>
        {folder === "trash" ? (
          <IconButton label={t("mail.actions.restore")} onClick={() => onAct(actions.restore)}>
            <ArchiveRestore />
          </IconButton>
        ) : folder === "spam" ? (
          <IconButton label={t("mail.actions.notSpam")} onClick={() => onAct(actions.notSpam)}>
            <MailCheck />
          </IconButton>
        ) : folder === "archive" || folder === "snoozed" ? (
          <IconButton
            label={t("mail.actions.moveToInbox")}
            onClick={() => onAct(folder === "snoozed" ? actions.unsnooze : actions.moveToInbox)}
          >
            <Inbox />
          </IconButton>
        ) : (
          <IconButton label={t("mail.actions.archive")} onClick={() => onAct(actions.archive)}>
            <Archive />
          </IconButton>
        )}
        {folder !== "spam" && folder !== "trash" && (
          <IconButton label={t("mail.actions.spam")} onClick={() => onAct(actions.spam)} className="hidden sm:inline-flex">
            <OctagonAlert />
          </IconButton>
        )}
        <IconButton
          label={folder === "trash" || folder === "spam" ? t("mail.actions.deleteForever") : t("mail.actions.delete")}
          onClick={() => (folder === "trash" || folder === "spam" ? onDeleteForever(ids) : onAct(actions.trash))}
          className="hover:text-destructive"
        >
          <Trash2 />
        </IconButton>
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
        <IconButton label={t("mail.actions.markUnread")} onClick={() => onAct((x) => actions.setRead(x, false), "close")}>
          <Mail />
        </IconButton>
        {canSnooze && (
          <MenuButton label={t("mail.actions.snooze")} icon={<Clock />}>
            {(close) => (
              <SnoozeMenu
                onSelect={(date) => {
                  close();
                  onAct((x) => actions.snooze(x, date));
                }}
              />
            )}
          </MenuButton>
        )}
        <MenuButton label={t("mail.actions.label")} icon={<Tag />}>
          {() => (
            <LabelMenu
              threads={[thread]}
              onToggle={(id, add) => actions.toggleLabel(ids, id, add)}
              onCreate={onCreateLabel}
            />
          )}
        </MenuButton>
        <MenuButton label={t("mail.actions.moveTo")} icon={<FolderInput />} className="hidden sm:inline-flex">
          {(close) => (
            <div role="menu" className="w-48">
              {(["inbox", "archive", "spam", "trash"] as const)
                .filter((f) => f !== folder)
                .map((f) => {
                  const Icon = FOLDER_ICONS[f];
                  return (
                    <PopoverItem
                      key={f}
                      icon={<Icon />}
                      onClick={() => {
                        close();
                        moveTo(f);
                      }}
                    >
                      {t(`mail.folders.${f}`)}
                    </PopoverItem>
                  );
                })}
            </div>
          )}
        </MenuButton>
        <IconButton label={t("mail.actions.print")} onClick={() => window.print()} className="hidden lg:inline-flex">
          <Printer />
        </IconButton>

        <div className="ms-auto flex items-center">
          {position && (
            <span className="numeric hidden px-1.5 text-xs text-muted-foreground xl:inline">
              {t("mail.reader.position", { index: formatNumber(position.index + 1), total: formatNumber(position.total) })}
            </span>
          )}
          <IconButton label={t("mail.actions.newer")} onClick={onPrev} disabled={!onPrev} className="hidden min-[400px]:inline-flex">
            <ChevronLeft />
          </IconButton>
          <IconButton label={t("mail.actions.older")} onClick={onNext} disabled={!onNext} className="hidden min-[400px]:inline-flex">
            <ChevronRight />
          </IconButton>
          <MenuButton label={t("mail.actions.more")} icon={<EllipsisVertical />} align="end">
            {(close) => (
              <div role="menu" className="w-60">
                <PopoverItem
                  icon={<Flag />}
                  onClick={() => {
                    close();
                    actions.setImportant(ids, !thread.important);
                  }}
                >
                  {thread.important ? t("mail.actions.markNotImportant") : t("mail.actions.markImportant")}
                </PopoverItem>
                {folder !== "spam" && folder !== "trash" && (
                  <PopoverItem icon={<OctagonAlert />} className="sm:hidden" onClick={() => (close(), onAct(actions.spam))}>
                    {t("mail.actions.spam")}
                  </PopoverItem>
                )}
                <PopoverItem icon={<Printer />} className="lg:hidden" onClick={() => (close(), window.print())}>
                  {t("mail.actions.print")}
                </PopoverItem>
                <PopoverSeparator />
                <PopoverItem icon={<Filter />} onClick={() => (close(), notAvailable(t("mail.actions.filterSimilar")))}>
                  {t("mail.actions.filterSimilar")}
                </PopoverItem>
                <PopoverItem icon={<Code />} onClick={() => (close(), notAvailable(t("mail.actions.showOriginal")))}>
                  {t("mail.actions.showOriginal")}
                </PopoverItem>
                {lastFrom && (
                  <PopoverItem
                    icon={<Ban />}
                    className="text-destructive"
                    onClick={() => {
                      close();
                      showSnackbar({ message: t("mail.feedback.blocked", { name: lastFrom.from.name }) });
                    }}
                  >
                    {t("mail.actions.blockSender", { name: lastFrom.from.name })}
                  </PopoverItem>
                )}
              </div>
            )}
          </MenuButton>
        </div>
      </div>

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto">
        {banner && (
          <div className={cn("mx-4 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border px-3 py-2 text-xs sm:mx-6", banner.tone)}>
            <span className="[&_svg]:size-4">{banner.icon}</span>
            <span className="min-w-0 flex-1">{banner.text}</span>
            <Button variant="outline" size="sm" onClick={banner.action.run} className="h-7 bg-card text-foreground">
              {banner.action.label}
            </Button>
          </div>
        )}

        <div className="px-4 pb-2 pt-5 sm:px-6">
          <h2 dir="auto" className={cn(BIDI, "break-words text-lg font-semibold leading-snug sm:text-xl")}>{thread.subject || t("mail.list.noSubject")}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {thread.important && (
              <span className="inline-flex items-center gap-1 rounded bg-warning/10 px-1.5 py-px text-[11px] font-medium text-warning">
                <Flag className="size-3 fill-current" />
                {t("mail.reader.important")}
              </span>
            )}
            <span className="rounded bg-muted px-1.5 py-px text-[11px] font-medium text-muted-foreground">
              {t(`mail.folders.${folder}`)}
            </span>
            {threadLabels.map((label) => (
              <LabelChip key={label.id} label={label} onRemove={() => actions.toggleLabel(ids, label.id, false)} />
            ))}
            {messages.length > 1 && (
              <span className="numeric text-[11px] text-muted-foreground">· {t("mail.reader.thread", { count: messages.length })}</span>
            )}
          </div>
        </div>

        <div className="divide-y">
          {collapseMiddle ? (
            <>
              {renderMessage(messages[0])}
              <div className="relative py-2">
                <div className="absolute inset-x-0 top-1/2 space-y-[3px]">
                  <div className="h-px bg-border" />
                  <div className="h-px bg-border" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="numeric relative mx-auto flex h-7 items-center rounded-full border bg-card px-3 text-xs font-medium text-muted-foreground shadow-sm hover:bg-accent hover:text-foreground"
                >
                  {t("mail.reader.olderMessages", { count: hiddenCount })}
                </button>
              </div>
              {messages.slice(-2).map(renderMessage)}
            </>
          ) : (
            messages.map(renderMessage)
          )}
        </div>

        {canReply && (
          <div className="px-4 pb-6 pt-2 sm:px-6">
            {reply ? (
              <ReplyComposer
                key={reply.key}
                thread={thread}
                state={reply}
                onModeChange={(mode) => onReply(mode)}
                onClose={onReplyClose}
              />
            ) : (
              <div className="space-y-3 sm:ps-12">
                {lastFrom && !isMe(last.from) && !last.promo && !last.security && (
                  <div className="flex flex-wrap items-center gap-2" aria-label={t("mail.reader.smartReplies")} role="group">
                    <Sparkles className="size-3.5 text-primary" aria-hidden />
                    {SMART_REPLIES.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onReply("reply", t(key))}
                        className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                      >
                        {t(key)}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {(["reply", "replyAll", "forward"] as const)
                    .filter((m) => m !== "replyAll" || hasCc)
                    .map((m) => {
                      const Icon = REPLY_ICONS[m];
                      return (
                        <Button key={m} variant="outline" onClick={() => onReply(m)} className="h-9 gap-2 rounded-full px-4">
                          <Icon className={replyIconClass(m)} />
                          {t(`mail.actions.${m}`)}
                        </Button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
