import * as React from "react";
import { Archive, ChevronDown, Inbox, MessagesSquare, Pin, SearchX, SquarePen, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";
import { Tabs } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import type { Conversation, MyStatus } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useChatStore } from "@/store/chat.store";
import { UserAvatar } from "./chat-avatar";
import { ConversationItem, type ConversationAction } from "./conversation-item";
import { MY_PRESENCE, conversationTitle, lastMessage } from "./helpers";

type Filter = "all" | "unread" | "groups" | "archived";

const FILTERS: Filter[] = ["all", "unread", "groups", "archived"];
const STATUSES: MyStatus[] = ["online", "away", "busy", "invisible"];

const STATUS_DOT: Record<MyStatus, string> = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  invisible: "border-2 border-muted-foreground bg-transparent",
};

export interface ConversationSidebarProps {
  activeId: string | null;
  onSelect: (id: string) => void;
  onAction: (conversation: Conversation, action: ConversationAction) => void;
  onNewChat: () => void;
  className?: string;
}

function SectionLabel({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 px-2.5 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground [&_svg]:size-3">
      {icon}
      {children}
    </p>
  );
}

export function ConversationSidebar({ activeId, onSelect, onAction, onNewChat, className }: ConversationSidebarProps) {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const conversations = useChatStore((s) => s.conversations);
  const messages = useChatStore((s) => s.messages);
  const typing = useChatStore((s) => s.typing);
  const myStatus = useChatStore((s) => s.myStatus);
  const setMyStatus = useChatStore((s) => s.setMyStatus);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [query, setQuery] = React.useState("");

  const sorted = React.useMemo(() => {
    const time = (c: Conversation) => new Date(lastMessage(messages[c.id])?.createdAt ?? c.createdAt).getTime();
    return [...conversations].sort((a, b) => time(b) - time(a));
  }, [conversations, messages]);

  const inbox = sorted.filter((c) => !c.archived);
  const counts: Record<Filter, number> = {
    all: inbox.length,
    unread: inbox.filter((c) => c.unread > 0).length,
    groups: inbox.filter((c) => c.kind === "group").length,
    archived: sorted.length - inbox.length,
  };

  const byFilter = {
    all: inbox,
    unread: inbox.filter((c) => c.unread > 0 || c.id === activeId),
    groups: inbox.filter((c) => c.kind === "group"),
    archived: sorted.filter((c) => c.archived),
  }[filter];

  const q = query.trim().toLowerCase();
  const results = q
    ? byFilter.filter(
        (c) =>
          conversationTitle(c).toLowerCase().includes(q) ||
          (messages[c.id] ?? []).some((m) => !m.deleted && m.text?.toLowerCase().includes(q)),
      )
    : byFilter;

  const sectioned = !q && filter !== "archived";
  const pinned = sectioned ? results.filter((c) => c.pinned) : [];
  const rest = sectioned ? results.filter((c) => !c.pinned) : results;

  const renderItem = (c: Conversation) => (
    <ConversationItem
      key={c.id}
      conversation={c}
      last={lastMessage(messages[c.id])}
      typing={typing[c.id] ?? []}
      active={c.id === activeId}
      onSelect={() => onSelect(c.id)}
      onAction={(action) => onAction(c, action)}
    />
  );

  const emptyIcons: Record<Filter, React.ReactNode> = {
    all: <MessagesSquare />,
    unread: <Inbox />,
    groups: <Users />,
    archived: <Archive />,
  };

  return (
    <aside className={cn("min-h-0 w-full shrink-0 flex-col border-e bg-card md:w-72 lg:w-80", className)}>
      <div className="flex items-center gap-3 px-3 pb-2 pt-3">
        <UserAvatar name={user?.name ?? t("chat.you")} src={user?.avatarUrl} presence={MY_PRESENCE[myStatus]} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user?.name ?? t("chat.you")}</p>
          <DropdownMenu
            bare
            ariaLabel={t("chat.presence.setStatus")}
            trigger={
              <span className="flex items-center gap-1.5 rounded px-0.5 text-xs text-muted-foreground hover:text-foreground">
                <span className={cn("size-2 rounded-full", STATUS_DOT[myStatus])} />
                {t(`chat.presence.${myStatus}`)}
                <ChevronDown className="size-3" />
              </span>
            }
            items={STATUSES.map((s) => ({
              label: t(`chat.presence.${s}`),
              icon: <span className={cn("block size-2.5 rounded-full", STATUS_DOT[s])} />,
              selected: s === myStatus,
              onClick: () => setMyStatus(s),
            }))}
          />
        </div>
        <Button variant="ghost" size="icon" onClick={onNewChat} aria-label={t("chat.sidebar.newChat")} title={t("chat.sidebar.newChat")}>
          <SquarePen />
        </Button>
      </div>

      <div className="space-y-2.5 border-b px-3 pb-3">
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("chat.sidebar.searchPlaceholder")}
          aria-label={t("chat.sidebar.searchLabel")}
          className="h-9 bg-muted/40"
        />
        <Tabs
          variant="pills"
          active={filter}
          onChange={(id) => setFilter(id as Filter)}
          className="[&>button]:flex-auto [&>button]:justify-center [&>button]:gap-1 [&>button]:px-1.5 [&>button]:text-xs"
          tabs={FILTERS.map((f) => ({
            id: f,
            label: t(`chat.filters.${f}`),
            badge:
              f !== "all" && counts[f] > 0 ? (
                <span
                  className={cn(
                    "numeric rounded-full px-1.5 text-[10px] leading-4",
                    f === "unread" ? "bg-primary text-primary-foreground" : "bg-muted-foreground/15",
                  )}
                >
                  {formatNumber(counts[f])}
                </span>
              ) : undefined,
          }))}
        />
      </div>

      <nav className="scrollbar-slim min-h-0 flex-1 overflow-y-auto px-2 pb-2" aria-label={t("chat.filters.label")}>
        {results.length === 0 ? (
          <EmptyState
            icon={q ? <SearchX /> : emptyIcons[filter]}
            title={q ? t("chat.sidebar.noResults") : t(`chat.sidebar.empty.${filter}`)}
            description={q ? t("chat.sidebar.noResultsDescription", { query }) : t(`chat.sidebar.emptyDescription.${filter}`)}
            className="px-4"
          />
        ) : (
          <>
            {pinned.length > 0 && (
              <>
                <SectionLabel icon={<Pin className="rotate-45" />}>{t("chat.sidebar.pinned")}</SectionLabel>
                {pinned.map(renderItem)}
              </>
            )}
            <SectionLabel icon={filter === "archived" ? <Archive /> : undefined}>
              {q ? t("chat.sidebar.results") : filter === "archived" ? t("chat.sidebar.archived") : t("chat.sidebar.allMessages")}
            </SectionLabel>
            {rest.map(renderItem)}
          </>
        )}
      </nav>
    </aside>
  );
}
