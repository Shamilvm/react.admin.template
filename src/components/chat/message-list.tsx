import * as React from "react";
import { ChevronDown, Lock } from "lucide-react";
import { useT } from "@/i18n";
import { ME, type ChatMessage, type Conversation } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { formatDayLabel, isSameDay } from "./format";
import { systemText } from "./helpers";
import { MessageItem, type MessageHandlers } from "./message-item";
import { TypingIndicator } from "./typing-indicator";

const GROUP_WINDOW = 5 * 60_000;
const NEAR_BOTTOM = 80;

type Row =
  | { type: "day"; key: string; label: string }
  | { type: "unread"; key: string }
  | { type: "system"; key: string; message: ChatMessage }
  | { type: "message"; key: string; message: ChatMessage; first: boolean; last: boolean };

export interface MessageListProps extends MessageHandlers {
  conversation: Conversation;
  messages: ChatMessage[];
  typing: string[];
  unreadMarker: { messageId: string; count: number } | null;
  searchQuery: string;
  activeMatchId: string | null;
  jumpRequest: { id: string; nonce: number } | null;
  empty?: React.ReactNode;
}

function scrollToTarget(container: HTMLElement, target: Element, align: "start" | "center", smooth = false) {
  const offset = target.getBoundingClientRect().top - container.getBoundingClientRect().top;
  const top =
    container.scrollTop + offset - (align === "center" ? container.clientHeight / 2 - target.clientHeight / 2 : 16);
  container.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
}

export function MessageList({
  conversation,
  messages,
  typing,
  unreadMarker,
  searchQuery,
  activeMatchId,
  jumpRequest,
  empty,
  ...handlers
}: MessageListProps) {
  const t = useT();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const atBottomRef = React.useRef(true);
  const prevLength = React.useRef(messages.length);
  const [showJump, setShowJump] = React.useState(false);
  const [newCount, setNewCount] = React.useState(0);
  const [highlightId, setHighlightId] = React.useState<string | null>(null);

  const byId = React.useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);

  const rows = React.useMemo(() => {
    const out: Row[] = [];
    const joins = (a?: ChatMessage, b?: ChatMessage) =>
      !!a &&
      !!b &&
      !a.system &&
      !b.system &&
      a.senderId === b.senderId &&
      isSameDay(a.createdAt, b.createdAt) &&
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() < GROUP_WINDOW &&
      unreadMarker?.messageId !== b.id;

    messages.forEach((m, i) => {
      const prev = messages[i - 1];
      const next = messages[i + 1];
      if (!prev || !isSameDay(prev.createdAt, m.createdAt)) {
        out.push({ type: "day", key: `day-${m.id}`, label: formatDayLabel(m.createdAt, t) });
      }
      if (unreadMarker?.messageId === m.id) out.push({ type: "unread", key: "unread" });
      if (m.system) out.push({ type: "system", key: m.id, message: m });
      else out.push({ type: "message", key: m.id, message: m, first: !joins(prev, m) || !isSameDay(prev.createdAt, m.createdAt), last: !joins(m, next) });
    });
    return out;
  }, [messages, unreadMarker, t]);

  const scrollToBottom = React.useCallback((smooth: boolean) => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  React.useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const divider = el.querySelector("[data-unread-divider]");
    if (divider) scrollToTarget(el, divider, "start");
    else el.scrollTop = el.scrollHeight;
  }, []);

  React.useEffect(() => {
    const added = messages.length - prevLength.current;
    prevLength.current = messages.length;
    if (added <= 0) return;
    const latest = messages[messages.length - 1];
    if (latest.senderId === ME || atBottomRef.current) scrollToBottom(true);
    else setNewCount((c) => c + added);
  }, [messages, scrollToBottom]);

  React.useEffect(() => {
    if (typing.length && atBottomRef.current) scrollToBottom(true);
  }, [typing.length, scrollToBottom]);

  React.useEffect(() => {
    const el = scrollRef.current;
    const target = activeMatchId && el?.querySelector(`[data-message-id="${activeMatchId}"]`);
    if (el && target) scrollToTarget(el, target, "center", true);
  }, [activeMatchId]);

  React.useEffect(() => {
    if (!jumpRequest) return;
    const el = scrollRef.current;
    const target = el?.querySelector(`[data-message-id="${jumpRequest.id}"]`);
    if (!el || !target) return;
    scrollToTarget(el, target, "center", true);
    setHighlightId(jumpRequest.id);
    const id = window.setTimeout(() => setHighlightId(null), 1600);
    return () => window.clearTimeout(id);
  }, [jumpRequest]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    atBottomRef.current = distance < NEAR_BOTTOM;
    setShowJump(distance > 240);
    if (distance < NEAR_BOTTOM) setNewCount(0);
  };

  const jumpTo = React.useCallback((id: string) => {
    const el = scrollRef.current;
    const target = el?.querySelector(`[data-message-id="${id}"]`);
    if (!el || !target) return;
    scrollToTarget(el, target, "center", true);
    setHighlightId(id);
    window.setTimeout(() => setHighlightId((h) => (h === id ? null : h)), 1600);
  }, []);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={onScroll}
        role="log"
        aria-live="polite"
        aria-label={t("chat.list.label")}
        className="scrollbar-slim absolute inset-0 overflow-y-auto overflow-x-hidden bg-muted/40 pb-4 [background-image:radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:18px_18px]"
      >
        {messages.length === 0 ? (
          empty
        ) : (
          <>
            <p className="mx-auto mt-4 flex w-fit max-w-[85%] items-start gap-1.5 rounded-lg bg-warning/10 px-3 py-1.5 text-center text-[11px] text-warning ring-1 ring-warning/20">
              <Lock className="mt-0.5 size-3 shrink-0" />
              {t("chat.list.encrypted")}
            </p>
            {rows.map((row) => {
              if (row.type === "day") {
                return (
                  <div key={row.key} className="pointer-events-none sticky top-2 z-10 mt-4 flex justify-center">
                    <span className="rounded-full border bg-card/95 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur">
                      {row.label}
                    </span>
                  </div>
                );
              }
              if (row.type === "unread") {
                return (
                  <div key={row.key} data-unread-divider className="my-4 flex items-center gap-3 px-3 sm:px-5">
                    <span className="h-px flex-1 bg-primary/30" />
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                      {t("chat.unreadCount", { count: unreadMarker?.count ?? 0 })}
                    </span>
                    <span className="h-px flex-1 bg-primary/30" />
                  </div>
                );
              }
              if (row.type === "system") {
                return (
                  <div key={row.key} className="mt-3 flex justify-center px-6">
                    <span className="max-w-full rounded-full bg-card/90 px-3 py-1 text-center text-xs text-muted-foreground shadow-sm">
                      {systemText(row.message, t)}
                    </span>
                  </div>
                );
              }
              const m = row.message;
              return (
                <MessageItem
                  key={row.key}
                  message={m}
                  conversation={conversation}
                  first={row.first}
                  last={row.last}
                  replyTo={m.replyToId ? byId.get(m.replyToId) : undefined}
                  highlighted={highlightId === m.id}
                  searchQuery={searchQuery}
                  activeMatch={activeMatchId === m.id}
                  onJumpTo={jumpTo}
                  {...handlers}
                />
              );
            })}
            {typing.length > 0 && <TypingIndicator userIds={typing} conversation={conversation} />}
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => scrollToBottom(true)}
        aria-label={newCount ? t("chat.newMessages", { count: newCount }) : t("chat.list.jumpToLatest")}
        className={cn(
          "absolute bottom-4 end-4 z-20 flex size-10 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-raised transition-all hover:text-foreground",
          showJump ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0",
        )}
      >
        <ChevronDown className="size-5" />
        {newCount > 0 && (
          <span className="numeric absolute -top-2 end-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
            {formatNumber(newCount)}
          </span>
        )}
      </button>
    </div>
  );
}
