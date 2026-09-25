import * as React from "react";
import {
  ArrowLeft,
  Search,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  MessageSquare,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { useT, type TFunction } from "@/i18n";
import { cn, formatDate, formatRelativeTime } from "@/lib/utils";

interface Conversation {
  id: string;
  name: string;
  online: boolean;
  unread: number;
}

interface Message {
  id: string;
  sender: "me" | "other";
  text: string;
  sentAt: number;
}

const MINUTE = 60_000;
const DAY = 86_400_000;
const ago = (ms: number) => Date.now() - ms;

const CONVERSATIONS: Conversation[] = [
  { id: "c1", name: "Alice Johnson", online: true, unread: 2 },
  { id: "c2", name: "Bob Smith", online: false, unread: 0 },
  { id: "c3", name: "Carol Davis", online: true, unread: 0 },
  { id: "c4", name: "Engineering Team", online: true, unread: 5 },
];

const INITIAL_THREADS: Record<string, Message[]> = {
  c1: [
    { id: "m1", sender: "other", text: "Hey! Have you had a chance to look at the new admin layout?", sentAt: ago(24 * MINUTE) },
    { id: "m2", sender: "me", text: "Yes! The 19 dynamic theme palettes look incredible and the UX is super snappy.", sentAt: ago(22 * MINUTE) },
    { id: "m3", sender: "other", text: "Awesome! Let's review the design system updates together today.", sentAt: ago(12 * MINUTE) },
  ],
  c2: [
    { id: "m4", sender: "other", text: "The Q3 sales numbers look promising.", sentAt: ago(DAY + 30 * MINUTE) },
    { id: "m5", sender: "me", text: "Great news — can you share the breakdown by region?", sentAt: ago(DAY + 20 * MINUTE) },
  ],
  c3: [{ id: "m6", sender: "other", text: "Can you approve the draft marketing copy?", sentAt: ago(2 * DAY) }],
  c4: [
    { id: "m7", sender: "other", text: "Staging deploy is green 🎉", sentAt: ago(3 * DAY + 10 * MINUTE) },
    { id: "m8", sender: "other", text: "Release build v2.4 passed all integration tests.", sentAt: ago(3 * DAY) },
  ],
};

const lastMessage = (thread: Message[] | undefined) => thread?.[thread.length - 1];

const startOfDay = (ts: number) => new Date(ts).setHours(0, 0, 0, 0);

function formatMessageTime(sentAt: number, t: TFunction) {
  const days = Math.round((startOfDay(Date.now()) - startOfDay(sentAt)) / DAY);
  if (days === 0) return formatDate(new Date(sentAt), { hour: "numeric", minute: "2-digit" });
  if (days === 1) return t("common.time.yesterday");
  return formatRelativeTime(new Date(sentAt));
}

export default function MessagesPage() {
  const { toast } = useToast();
  const t = useT();
  const [conversations, setConversations] = React.useState(CONVERSATIONS);
  const [threads, setThreads] = React.useState(INITIAL_THREADS);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [input, setInput] = React.useState("");
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // On desktop show the first conversation by default; on mobile start on the list.
  React.useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) setActiveId(CONVERSATIONS[0].id);
  }, []);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const messages = activeId ? threads[activeId] ?? [] : [];

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [activeId, messages.length]);

  const filtered = conversations.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const last = lastMessage(threads[c.id])?.text ?? "";
    return c.name.toLowerCase().includes(q) || last.toLowerCase().includes(q);
  });

  const openConversation = (id: string) => {
    setActiveId(id);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    setInput("");
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || !activeId) return;

    const newMsg: Message = {
      id: `m_${Date.now()}`,
      sender: "me",
      text,
      sentAt: Date.now(),
    };

    setThreads((prev) => ({ ...prev, [activeId]: [...(prev[activeId] ?? []), newMsg] }));
    setInput("");
    inputRef.current?.focus();
  };

  const notAvailable = (feature: string) =>
    toast({
      title: t("workspace.messages.unavailableTitle", { feature }),
      description: t("workspace.messages.demoWorkspace"),
      tone: "info",
    });

  return (
    <div className="flex flex-col">
      <PageHeader
        title={t("workspace.messages.title")}
        description={t("workspace.messages.description")}
        className="hidden sm:flex"
      />

      <Card className="flex h-[calc(100dvh-5.5rem)] min-h-[420px] overflow-hidden sm:h-[calc(100dvh-12rem)] lg:h-[calc(100dvh-13rem)]">
        <aside
          className={cn(
            "flex w-full shrink-0 flex-col border-e bg-card md:w-72 lg:w-80",
            active ? "hidden md:flex" : "flex",
          )}
        >
          <div className="border-b p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("workspace.messages.searchPlaceholder")}
                aria-label={t("workspace.messages.searchLabel")}
                className="h-9 ps-9"
              />
            </div>
          </div>

          <div className="scrollbar-slim flex-1 divide-y overflow-y-auto">
            {filtered.length === 0 && (
              <p className="p-6 text-center text-xs text-muted-foreground">
                {t("workspace.messages.noMatches", { query })}
              </p>
            )}
            {filtered.map((c) => {
              const last = lastMessage(threads[c.id]);
              const isSelected = c.id === activeId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openConversation(c.id)}
                  className={cn(
                    "flex w-full items-start gap-3 p-3 text-start transition-colors",
                    isSelected ? "bg-accent" : "hover:bg-muted/40",
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar name={c.name} size="md" />
                    {c.online && (
                      <span className="absolute bottom-0 end-0 size-2.5 rounded-full bg-success ring-2 ring-background" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                      {last && (
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {formatMessageTime(last.sentAt, t)}
                        </span>
                      )}
                    </div>
                    <p className={cn("mt-0.5 truncate text-xs", c.unread ? "font-medium text-foreground" : "text-muted-foreground")}>
                      {last?.sender === "me" && t("workspace.messages.youPrefix")}
                      {last?.text}
                    </p>
                  </div>
                  {c.unread > 0 && (
                    <Badge
                      variant="destructive"
                      className="h-5 min-w-5 justify-center px-1.5 text-[10px]"
                      aria-label={t("workspace.messages.unreadCount", { count: c.unread })}
                    >
                      {c.unread}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <section className={cn("min-w-0 flex-1 flex-col bg-background", active ? "flex" : "hidden md:flex")}>
          {!active ? (
            <EmptyState
              icon={<MessageSquare />}
              title={t("workspace.messages.selectTitle")}
              description={t("workspace.messages.selectDescription")}
              className="h-full"
            />
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 border-b bg-card p-2.5 sm:p-3.5">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 md:hidden"
                    onClick={() => setActiveId(null)}
                    aria-label={t("workspace.messages.backToConversations")}
                  >
                    <ArrowLeft className="size-4" />
                  </Button>
                  <Avatar name={active.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{active.name}</p>
                    <span className={cn("text-[11px]", active.online ? "text-success" : "text-muted-foreground")}>
                      {active.online ? t("common.status.online") : t("common.status.offline")}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => notAvailable(t("workspace.messages.voiceCall"))}
                    aria-label={t("workspace.messages.voiceCall")}
                  >
                    <Phone className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hidden size-8 min-[400px]:inline-flex"
                    onClick={() => notAvailable(t("workspace.messages.videoCall"))}
                    aria-label={t("workspace.messages.videoCall")}
                  >
                    <Video className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => notAvailable(t("workspace.messages.conversationSettings"))}
                    aria-label={t("workspace.messages.moreOptions")}
                  >
                    <MoreVertical className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="scrollbar-slim flex-1 space-y-3 overflow-y-auto p-3 sm:p-4" aria-live="polite">
                {messages.map((m) => {
                  const isMe = m.sender === "me";
                  return (
                    <div key={m.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                      <div
                        className={cn(
                          "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm shadow-sm sm:max-w-[70%]",
                          isMe
                            ? "rounded-ee-none bg-primary text-primary-foreground"
                            : "rounded-es-none bg-muted text-foreground",
                        )}
                      >
                        {m.text}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-muted-foreground">{formatMessageTime(m.sentAt, t)}</span>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-1 border-t bg-card p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-2 sm:p-3"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="hidden size-8 shrink-0 min-[400px]:inline-flex"
                  onClick={() => notAvailable(t("workspace.messages.attachments"))}
                  aria-label={t("workspace.messages.attachFile")}
                >
                  <Paperclip className="size-4" />
                </Button>
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("workspace.messages.messagePlaceholder", { name: active.name })}
                  aria-label={t("workspace.messages.messageLabel")}
                  className="min-w-0 flex-1"
                  enterKeyHint="send"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="hidden size-8 shrink-0 sm:inline-flex"
                  onClick={() => notAvailable(t("workspace.messages.emojiPicker"))}
                  aria-label={t("workspace.messages.insertEmoji")}
                >
                  <Smile className="size-4" />
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  className="size-9 shrink-0"
                  disabled={!input.trim()}
                  aria-label={t("workspace.messages.send")}
                >
                  <Send className="size-4" />
                </Button>
              </form>
            </>
          )}
        </section>
      </Card>
    </div>
  );
}
