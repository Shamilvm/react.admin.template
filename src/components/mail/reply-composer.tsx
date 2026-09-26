import * as React from "react";
import { ChevronDown, Forward, Reply, ReplyAll, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PopoverItem } from "@/components/ui/popover";
import { useT } from "@/i18n";
import { ME, type MailAttachment, type MailContact, type MailThread } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { FormatToolbar, UploadList, useUploads } from "./composer-parts";
import { IconButton, MenuButton } from "./mail-menu";
import { createId, formatFullDate, isMe, lastMessage } from "./mail-utils";
import { useMailStore } from "./mail-store";
import { RecipientInput } from "./recipient-input";
import { ScheduleMenu } from "./time-menus";
import { useSendMail } from "./use-mail-actions";

export type ReplyMode = "reply" | "replyAll" | "forward";

export interface ReplyState {
  mode: ReplyMode;
  text: string;
  key: number;
}

export const REPLY_ICONS = {
  reply: Reply,
  replyAll: ReplyAll,
  forward: Forward,
} as const;

export const replyIconClass = (mode: ReplyMode) => (mode === "reply" ? undefined : "rtl:-scale-x-100");

export function replyRecipients(thread: MailThread, mode: ReplyMode): { to: MailContact[]; cc: MailContact[] } {
  if (mode === "forward") return { to: [], cc: [] };
  const last = [...thread.messages].reverse().find((m) => !isMe(m.from)) ?? lastMessage(thread);
  const primary = isMe(last.from) ? last.to : [last.from];
  if (mode === "reply") return { to: primary, cc: [] };
  const seen = new Set([ME.email, ...primary.map((p) => p.email)]);
  const cc = [...last.to, ...(last.cc ?? [])].filter((c) => !seen.has(c.email) && (seen.add(c.email), true));
  return { to: primary, cc };
}

export function ReplyComposer({
  thread,
  state,
  onModeChange,
  onClose,
}: {
  thread: MailThread;
  state: ReplyState;
  onModeChange: (mode: ReplyMode) => void;
  onClose: () => void;
}) {
  const t = useT();
  const appendMessage = useMailStore((s) => s.appendMessage);
  const setThreads = useMailStore((s) => s.setThreads);
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const { send } = useSendMail();
  const { uploads, add, remove } = useUploads();
  const [text, setText] = React.useState(state.text);
  const [forwardTo, setForwardTo] = React.useState<MailContact[]>([]);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { mode } = state;
  const last = lastMessage(thread);
  const recipients = replyRecipients(thread, mode);
  const ModeIcon = REPLY_ICONS[mode];

  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
    rootRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [state.key]);

  const attachments: MailAttachment[] = uploads
    .filter((u) => u.progress >= 100)
    .map((u) => ({ id: u.id, name: u.name, size: u.size }));

  const quoted = `${t("mail.composer.wrote", { date: formatFullDate(last.date), name: last.from.name })}\n${last.body}`;
  const forwarded = `${t("mail.composer.forwardedMessage")}\n${last.from.name} <${last.from.email}>\n${formatFullDate(last.date)}\n${thread.subject}\n\n${last.body}`;
  const canSend = mode === "forward" ? forwardTo.length > 0 : text.trim().length > 0;
  const subjectPrefix = mode === "forward" ? "Fwd: " : "Re: ";
  const subject = thread.subject.replace(/^(Re|Fwd):\s*/i, "");

  const submit = (scheduledFor?: Date) => {
    if (!canSend) return;
    if (mode === "forward" || scheduledFor) {
      send({
        to: mode === "forward" ? forwardTo : recipients.to,
        cc: recipients.cc,
        subject: subjectPrefix + subject,
        body: text,
        quoted: mode === "forward" ? forwarded : quoted,
        attachments,
        scheduledFor,
      });
    } else {
      const snapshot = useMailStore.getState().threads;
      appendMessage(thread.id, {
        id: createId("msg"),
        from: ME,
        to: recipients.to,
        cc: recipients.cc.length ? recipients.cc : undefined,
        date: new Date().toISOString(),
        body: text.trim(),
        quoted,
        attachments: attachments.length ? attachments : undefined,
      });
      showSnackbar({ message: t("mail.feedback.sent"), undo: () => setThreads(snapshot) });
    }
    onClose();
  };

  return (
    <div ref={rootRef} className="overflow-hidden rounded-xl border bg-card shadow-card focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
      <div className="flex items-start gap-1 border-b px-2 py-1.5">
        <MenuButton
          label={t("mail.composer.mode")}
          trigger={({ ref, open, toggle }) => (
            <button
              ref={ref}
              type="button"
              onClick={toggle}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-label={t("mail.composer.mode")}
              className="mt-0.5 flex h-7 shrink-0 items-center gap-0.5 rounded-md px-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <ModeIcon className={cn("size-4", replyIconClass(mode))} />
              <ChevronDown className="size-3" />
            </button>
          )}
        >
          {(close) => (
            <div role="menu" className="w-44">
              {(["reply", "replyAll", "forward"] as const).map((m) => {
                const Icon = REPLY_ICONS[m];
                return (
                  <PopoverItem
                    key={m}
                    active={m === mode}
                    icon={<Icon className={replyIconClass(m)} />}
                    onClick={() => {
                      close();
                      onModeChange(m);
                    }}
                  >
                    {t(`mail.actions.${m}`)}
                  </PopoverItem>
                );
              })}
            </div>
          )}
        </MenuButton>
        {mode === "forward" ? (
          <RecipientInput
            value={forwardTo}
            onChange={setForwardTo}
            label={t("mail.composer.to")}
            placeholder={t("mail.composer.recipientPlaceholder")}
            autoFocus
            className="py-0"
          />
        ) : (
          <p className="min-w-0 flex-1 truncate py-1.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{recipients.to.map((r) => r.name).join(", ")}</span>
            {recipients.cc.length > 0 && <span> · {t("mail.reader.cc", { names: recipients.cc.map((r) => r.name.split(" ")[0]).join(", ") })}</span>}
          </p>
        )}
      </div>
      <textarea
        ref={textareaRef}
        value={text}
        dir="auto"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          if (e.key === "Escape") onClose();
        }}
        placeholder={t("mail.composer.bodyPlaceholder")}
        aria-label={t("mail.composer.body")}
        rows={5}
        className="block w-full resize-none bg-transparent px-4 py-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground sm:text-sm"
      />
      {mode === "forward" && (
        <div dir="auto" className="mx-4 mb-3 whitespace-pre-line rounded-md border-s-2 border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground line-clamp-4">
          {forwarded}
        </div>
      )}
      <UploadList uploads={uploads} onRemove={remove} className="px-4 pb-3" />
      <div className="flex items-center gap-1 border-t px-2 py-1.5">
        <div className="flex shrink-0">
          <Button onClick={() => submit()} disabled={!canSend} size="sm" className="h-8 gap-1.5 rounded-e-none px-3.5">
            <Send className="size-3.5" />
            {t("mail.composer.send")}
          </Button>
          <MenuButton
            label={t("mail.schedule.options")}
            trigger={({ ref, open, toggle }) => (
              <Button
                ref={ref}
                size="sm"
                onClick={toggle}
                disabled={!canSend}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={t("mail.schedule.options")}
                className="h-8 rounded-s-none border-s border-primary-foreground/20 px-1.5"
              >
                <ChevronDown className="size-3.5" />
              </Button>
            )}
          >
            {(close) => (
              <ScheduleMenu
                onSelect={(date) => {
                  close();
                  submit(date);
                }}
              />
            )}
          </MenuButton>
        </div>
        <FormatToolbar textareaRef={textareaRef} value={text} onChange={setText} onAttach={add} className="min-w-0 flex-1 overflow-hidden" />
        <IconButton label={t("mail.composer.discard")} onClick={onClose} className="shrink-0 hover:text-destructive">
          <Trash2 />
        </IconButton>
      </div>
    </div>
  );
}
