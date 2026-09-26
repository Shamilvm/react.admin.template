import * as React from "react";
import { ChevronDown, EllipsisVertical, Forward, Lock, Paperclip, Printer, Reply, ReplyAll, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Popover, PopoverItem, PopoverSeparator } from "@/components/ui/popover";
import { useT } from "@/i18n";
import type { MailContact, MailMessage, MailThread, RsvpResponse } from "@/lib/mock/mail";
import { cn, formatRelativeTime } from "@/lib/utils";
import { MailAttachments } from "./mail-attachments";
import { MailBody } from "./mail-body";
import { CalendarInviteCard, PromoEmail, SecurityAlertCard } from "./mail-cards";
import { IconButton, MenuButton } from "./mail-menu";
import { BIDI, formatFullDate, formatListTime, isMe, snippet } from "./mail-utils";
import type { ReplyMode } from "./reply-composer";

function contactList(contacts: MailContact[], t: ReturnType<typeof useT>) {
  return contacts.map((c) => (isMe(c) ? t("mail.me") : c.name.split(" ")[0])).join(t("mail.separator"));
}

function DetailsPopover({ message, subject }: { message: MailMessage; subject: string }) {
  const t = useT();
  const ref = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const toMeOnly = message.to.length === 1 && isMe(message.to[0]);
  const summary = [
    toMeOnly ? t("mail.reader.toMe") : t("mail.reader.to", { names: contactList(message.to, t) }),
    message.cc?.length ? t("mail.reader.cc", { names: contactList(message.cc, t) }) : null,
  ]
    .filter(Boolean)
    .join(t("mail.separator"));
  const full = (c: MailContact) => (
    <span key={c.email} className="block">
      <span className="font-medium">{c.name}</span> <span className="text-muted-foreground">&lt;{c.email}&gt;</span>
    </span>
  );
  const rows: [string, React.ReactNode][] = [
    [t("mail.reader.details.from"), full(message.from)],
    [t("mail.reader.details.to"), message.to.map(full)],
    ...(message.cc?.length ? [[t("mail.reader.details.cc"), message.cc.map(full)] as [string, React.ReactNode]] : []),
    [t("mail.reader.details.date"), <span className="numeric">{formatFullDate(message.date)}</span>],
    [t("mail.reader.details.subject"), subject],
    [t("mail.reader.details.mailedBy"), message.from.email.split("@")[1]],
    [
      t("mail.reader.details.security"),
      <span className="inline-flex items-center gap-1">
        <Lock className="size-3 text-success" />
        {t("mail.reader.details.securityValue")}
      </span>,
    ],
  ];

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label={t("mail.reader.showDetails")}
        className="inline-flex max-w-full items-center gap-0.5 rounded-sm text-xs text-muted-foreground hover:text-foreground"
      >
        <span className="truncate">{summary}</span>
        <ChevronDown className={cn("size-3 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      <Popover open={open} onOpenChange={setOpen} anchorRef={ref} className="w-[min(24rem,calc(100vw-1.5rem))] p-3" aria-label={t("mail.reader.showDetails")}>
        <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-xs">
          {rows.map(([k, v]) => (
            <React.Fragment key={k}>
              <dt className="text-end text-muted-foreground">{k}</dt>
              <dd className="min-w-0 break-words">{v}</dd>
            </React.Fragment>
          ))}
        </dl>
      </Popover>
    </>
  );
}

export function CollapsedMessage({ message, onExpand }: { message: MailMessage; onExpand: () => void }) {
  const t = useT();
  const name = isMe(message.from) ? t("mail.me") : message.from.name;
  return (
    <button
      type="button"
      onClick={onExpand}
      aria-label={t("mail.reader.expand", { name })}
      className="flex w-full items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-muted/40 sm:px-6"
    >
      <Avatar name={message.from.name} size="sm" />
      <span dir="auto" className={cn(BIDI, "w-28 shrink-0 truncate text-sm font-medium sm:w-36")}>
        {name}
      </span>
      <span dir="auto" className={cn(BIDI, "min-w-0 flex-1 truncate text-xs text-muted-foreground")}>
        {snippet(message)}
      </span>
      {message.attachments?.length ? <Paperclip className="size-3 shrink-0 text-muted-foreground" /> : null}
      <span className="numeric shrink-0 text-xs text-muted-foreground">{formatListTime(message.date)}</span>
    </button>
  );
}

export interface ExpandedMessageProps {
  message: MailMessage;
  thread: MailThread;
  collapsible: boolean;
  onCollapse: () => void;
  onReply: (mode: ReplyMode) => void;
  onStar: () => void;
  onRsvp: (response: RsvpResponse) => void;
}

export function ExpandedMessage({ message, thread, collapsible, onCollapse, onReply, onStar, onRsvp }: ExpandedMessageProps) {
  const t = useT();
  const name = isMe(message.from) ? t("mail.me") : message.from.name;
  const special = message.promo || message.security;

  return (
    <article className="px-4 py-4 sm:px-6">
      <header
        className={cn("flex items-start gap-3", collapsible && "cursor-pointer")}
        onClick={(e) => {
          if (collapsible && !(e.target as HTMLElement).closest("button")) onCollapse();
        }}
      >
        <Avatar name={message.from.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
            <span dir="auto" className="truncate text-sm font-semibold">
              {name}
            </span>
            <span className="hidden truncate text-xs text-muted-foreground sm:inline">&lt;{message.from.email}&gt;</span>
          </div>
          <DetailsPopover message={message} subject={thread.subject} />
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {message.attachments?.length ? <Paperclip className="me-1 hidden size-3.5 text-muted-foreground sm:block" /> : null}
          <span className="numeric me-1 hidden text-end text-xs text-muted-foreground md:inline" title={formatFullDate(message.date)}>
            {formatListTime(message.date)} ({formatRelativeTime(message.date)})
          </span>
          <span className="numeric me-1 text-xs text-muted-foreground md:hidden">{formatListTime(message.date)}</span>
          <IconButton
            label={thread.starred ? t("mail.actions.unstar") : t("mail.actions.star")}
            aria-pressed={thread.starred}
            onClick={onStar}
            className={cn("hidden sm:inline-flex", thread.starred && "text-warning hover:text-warning")}
          >
            <Star className={cn(thread.starred && "fill-current")} />
          </IconButton>
          <IconButton label={t("mail.actions.reply")} onClick={() => onReply("reply")} className="hidden sm:inline-flex">
            <Reply />
          </IconButton>
          <MenuButton label={t("mail.actions.more")} icon={<EllipsisVertical />} align="end">
            {(close) => (
              <div role="menu">
                <PopoverItem icon={<Reply />} onClick={() => (close(), onReply("reply"))}>
                  {t("mail.actions.reply")}
                </PopoverItem>
                <PopoverItem icon={<ReplyAll className="rtl:-scale-x-100" />} onClick={() => (close(), onReply("replyAll"))}>
                  {t("mail.actions.replyAll")}
                </PopoverItem>
                <PopoverItem icon={<Forward className="rtl:-scale-x-100" />} onClick={() => (close(), onReply("forward"))}>
                  {t("mail.actions.forward")}
                </PopoverItem>
                <PopoverSeparator />
                <PopoverItem icon={<Star />} onClick={() => (close(), onStar())}>
                  {thread.starred ? t("mail.actions.unstar") : t("mail.actions.star")}
                </PopoverItem>
                <PopoverItem icon={<Printer />} onClick={() => (close(), window.print())}>
                  {t("mail.actions.print")}
                </PopoverItem>
              </div>
            )}
          </MenuButton>
        </div>
      </header>

      <div className={cn("mt-4", !special && "sm:ps-12")}>
        {message.security ? (
          <SecurityAlertCard alert={message.security} date={message.date} body={message.body} />
        ) : message.promo ? (
          <PromoEmail promo={message.promo} from={message.from} />
        ) : (
          <>
            {message.invite && (
              <div className="mb-5">
                <CalendarInviteCard invite={message.invite} onRsvp={onRsvp} />
              </div>
            )}
            <MailBody message={message} />
          </>
        )}
        {message.attachments?.length ? <MailAttachments attachments={message.attachments} /> : null}
      </div>
    </article>
  );
}
