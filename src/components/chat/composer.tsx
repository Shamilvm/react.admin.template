import * as React from "react";
import {
  BarChart3,
  Check,
  FileText,
  Image as ImageIcon,
  MapPin,
  Mic,
  Paperclip,
  Pencil,
  Reply,
  Send,
  ShieldBan,
  Smile,
  Trash2,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { useT } from "@/i18n";
import {
  CHAT_USERS,
  ME,
  MOCK_DOCUMENTS,
  MOCK_LOCATION,
  MOCK_POLL,
  waveform,
  type ChatMessage,
  type Conversation,
} from "@/lib/mock/chat";
import { cn } from "@/lib/utils";
import { useChatStore, type MessageDraft } from "@/store/chat.store";
import { EmojiPicker } from "./emoji-picker";
import { formatDuration } from "./format";
import { getUser, messagePreview } from "./helpers";

type AttachmentKind = "photo" | "document" | "contact" | "location" | "poll";

const ATTACHMENTS: { id: AttachmentKind; icon: LucideIcon; color: string }[] = [
  { id: "photo", icon: ImageIcon, color: "var(--chart-7)" },
  { id: "document", icon: FileText, color: "var(--chart-1)" },
  { id: "contact", icon: UserRound, color: "var(--chart-3)" },
  { id: "location", icon: MapPin, color: "var(--chart-6)" },
  { id: "poll", icon: BarChart3, color: "var(--chart-2)" },
];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

function buildAttachment(kind: AttachmentKind, conversation: Conversation): MessageDraft {
  const seed = Date.now();
  switch (kind) {
    case "photo":
      return {
        images: Array.from({ length: 1 + Math.floor(Math.random() * 4) }, (_, i) => ({
          id: `img-${seed}-${i}`,
          tone: Math.floor(Math.random() * 8),
        })),
      };
    case "document":
      return { file: pick(MOCK_DOCUMENTS) };
    case "contact":
      return { contactId: pick(CHAT_USERS.filter((u) => !conversation.memberIds.includes(u.id))).id };
    case "location":
      return { location: MOCK_LOCATION };
    case "poll":
      return { poll: { ...MOCK_POLL, options: MOCK_POLL.options.map((o) => ({ ...o, votes: [] })) } };
  }
}

export interface ComposerProps {
  conversation: Conversation;
  replyTo: ChatMessage | null;
  editing: ChatMessage | null;
  onCancelReply: () => void;
  onCancelEdit: () => void;
  onSend: (draft: MessageDraft) => void;
  onSaveEdit: (text: string) => void;
  onUnblock: () => void;
}

export function Composer({ conversation, replyTo, editing, onCancelReply, onCancelEdit, onSend, onSaveEdit, onUnblock }: ComposerProps) {
  const t = useT();
  const pushRecentEmoji = useChatStore((s) => s.pushRecentEmoji);
  const [text, setText] = React.useState("");
  const [emojiOpen, setEmojiOpen] = React.useState(false);
  const [attachOpen, setAttachOpen] = React.useState(false);
  const [recording, setRecording] = React.useState(false);
  const [seconds, setSeconds] = React.useState(0);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const emojiRef = React.useRef<HTMLButtonElement>(null);
  const attachRef = React.useRef<HTMLButtonElement>(null);

  React.useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  const wasEditing = React.useRef(false);
  React.useEffect(() => {
    if (editing) {
      setText(editing.text ?? "");
      textareaRef.current?.focus();
    } else if (wasEditing.current) {
      setText("");
    }
    wasEditing.current = !!editing;
  }, [editing]);

  React.useEffect(() => {
    if (replyTo) textareaRef.current?.focus();
  }, [replyTo]);

  React.useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRecording(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("keydown", onKey);
    };
  }, [recording]);

  if (conversation.blocked || conversation.left) {
    return (
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t bg-card px-4 py-3 text-center text-sm text-muted-foreground">
        <ShieldBan className="size-4 shrink-0" />
        <span>{conversation.blocked ? t("chat.composer.blocked") : t("chat.composer.leftGroup")}</span>
        {conversation.blocked && (
          <Button size="sm" variant="outline" onClick={onUnblock}>
            {t("chat.composer.unblock")}
          </Button>
        )}
      </div>
    );
  }

  const trimmed = text.trim();

  const submit = () => {
    if (!trimmed) return;
    if (editing) onSaveEdit(trimmed);
    else onSend({ text: trimmed });
    setText("");
  };

  const insertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + emoji + text.slice(end));
    pushRecentEmoji(emoji);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const attach = (kind: AttachmentKind) => {
    setAttachOpen(false);
    onSend(buildAttachment(kind, conversation));
  };

  const startRecording = () => {
    setSeconds(0);
    setRecording(true);
  };

  const sendRecording = () => {
    setRecording(false);
    onSend({ voice: { duration: Math.max(1, seconds), waveform: waveform(Date.now() % 97) } });
  };

  const contextMessage = editing ?? replyTo;
  const contextAuthor = replyTo ? (replyTo.senderId === ME ? t("chat.you") : (getUser(replyTo.senderId)?.name ?? "")) : "";

  return (
    <div className="shrink-0 border-t bg-card">
      {contextMessage && (
        <div className="flex items-center gap-3 border-b px-3 py-2 animate-fade-in sm:px-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            {editing ? <Pencil className="size-4" /> : <Reply className="size-4" />}
          </span>
          <div className="min-w-0 flex-1 border-s-2 border-primary ps-2.5">
            <p className="truncate text-xs font-semibold text-primary">
              {editing ? t("chat.composer.editing") : t("chat.composer.replyingTo", { name: contextAuthor })}
            </p>
            <p dir="auto" className="truncate text-start text-xs text-muted-foreground">{messagePreview(contextMessage, t).text}</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={editing ? onCancelEdit : onCancelReply}
            aria-label={editing ? t("chat.composer.cancelEdit") : t("chat.composer.cancelReply")}
          >
            <X />
          </Button>
        </div>
      )}

      <div className="flex items-end gap-1.5 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-2 sm:p-3">
        {recording ? (
          <div className="flex min-h-10 flex-1 items-center gap-2 animate-fade-in sm:gap-3" role="status" aria-label={t("chat.composer.recordingLabel", { time: formatDuration(seconds) })}>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setRecording(false)}
              aria-label={t("chat.composer.cancelRecording")}
            >
              <Trash2 />
            </Button>
            <div className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-full bg-muted/60 px-4">
              <span className="relative flex size-2.5 shrink-0">
                <span className="absolute inset-0 animate-ping rounded-full bg-destructive/60" />
                <span className="relative size-2.5 rounded-full bg-destructive" />
              </span>
              <span className="numeric shrink-0 text-sm font-medium">{formatDuration(seconds)}</span>
              <span className="hidden truncate text-xs text-muted-foreground min-[420px]:inline">{t("chat.composer.recording")}</span>
              <span className="ms-auto flex h-6 items-center gap-[3px] overflow-hidden" aria-hidden="true">
                {Array.from({ length: 18 }, (_, i) => (
                  <span
                    key={i}
                    className="w-[3px] animate-pulse rounded-full bg-primary/70"
                    style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 6) * 120}ms` }}
                  />
                ))}
              </span>
            </div>
            <Button size="icon" className="size-10 shrink-0 rounded-full" onClick={sendRecording} aria-label={t("chat.composer.sendRecording")}>
              <Send />
            </Button>
          </div>
        ) : (
          <>
            <Button
              ref={attachRef}
              variant="ghost"
              size="icon"
              className={cn("size-10 shrink-0 rounded-full", attachOpen && "bg-accent")}
              onClick={() => setAttachOpen((o) => !o)}
              aria-label={t("chat.composer.attach")}
              aria-haspopup="menu"
              aria-expanded={attachOpen}
              disabled={!!editing}
            >
              <Paperclip className={cn("transition-transform", attachOpen && "rotate-45")} />
            </Button>
            <div className="flex min-w-0 flex-1 items-end rounded-3xl border bg-background transition-shadow focus-within:ring-2 focus-within:ring-ring">
              <textarea
                ref={textareaRef}
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submit();
                  } else if (e.key === "Escape" && (editing || replyTo)) {
                    e.preventDefault();
                    if (editing) onCancelEdit();
                    else onCancelReply();
                  }
                }}
                placeholder={t("chat.composer.placeholder")}
                aria-label={t("chat.composer.label")}
                title={t("chat.composer.hint")}
                enterKeyHint="send"
                className="scrollbar-slim max-h-40 min-h-10 min-w-0 flex-1 resize-none bg-transparent py-2.5 pe-1 ps-4 text-base leading-5 outline-none placeholder:text-muted-foreground sm:text-sm"
              />
              <button
                ref={emojiRef}
                type="button"
                onClick={() => setEmojiOpen((o) => !o)}
                aria-label={t("chat.composer.emoji")}
                aria-haspopup="dialog"
                aria-expanded={emojiOpen}
                className={cn(
                  "m-1 flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  emojiOpen && "bg-accent text-primary",
                )}
              >
                <Smile className="size-5" />
              </button>
            </div>
            {trimmed || editing ? (
              <Button
                size="icon"
                className="size-10 shrink-0 rounded-full animate-fade-in"
                onClick={submit}
                disabled={!trimmed}
                aria-label={editing ? t("chat.composer.saveEdit") : t("chat.composer.send")}
              >
                {editing ? <Check /> : <Send />}
              </Button>
            ) : (
              <Button size="icon" variant="secondary" className="size-10 shrink-0 rounded-full" onClick={startRecording} aria-label={t("chat.composer.record")}>
                <Mic />
              </Button>
            )}
          </>
        )}
      </div>

      <Popover open={emojiOpen} onOpenChange={setEmojiOpen} anchorRef={emojiRef} align="end" className="p-1.5" aria-label={t("chat.emoji.label")}>
        <EmojiPicker onSelect={insertEmoji} />
      </Popover>

      <Popover open={attachOpen} onOpenChange={setAttachOpen} anchorRef={attachRef} align="start" className="p-2" aria-label={t("chat.composer.attach")}>
        <div role="menu" className="grid w-64 grid-cols-3 gap-1">
          {ATTACHMENTS.map(({ id, icon: Icon, color }) => (
            <button
              key={id}
              type="button"
              role="menuitem"
              onClick={() => attach(id)}
              className="flex flex-col items-center gap-1.5 rounded-lg p-2 text-center text-xs transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
            >
              <span className="flex size-11 items-center justify-center rounded-full text-white shadow-sm" style={{ background: color }}>
                <Icon className="size-5" />
              </span>
              <span className="leading-tight">{t(`chat.composer.attachments.${id}`)}</span>
            </button>
          ))}
        </div>
      </Popover>
    </div>
  );
}
