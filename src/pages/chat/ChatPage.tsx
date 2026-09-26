import * as React from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Offcanvas } from "@/components/ui/offcanvas";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import {
  CallModal,
  Composer,
  ConversationAvatar,
  ConversationSidebar,
  EmptyThread,
  InfoPanel,
  Lightbox,
  MessageList,
  NoConversationSelected,
  PickerModal,
  ThreadHeader,
  ThreadSearchBar,
  UserAvatar,
  conversationTitle,
  exportConversation,
  getUser,
  groupStatus,
  type ConversationAction,
  type LightboxItem,
  type MessageHandlers,
  type PickerItem,
} from "@/components/chat";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useT } from "@/i18n";
import { CHAT_USERS, ME, type ChatMessage, type Conversation } from "@/lib/mock/chat";
import { cn } from "@/lib/utils";
import { useChatStore, type MessageDraft } from "@/store/chat.store";

type ConfirmState =
  | { kind: "deleteChat" | "clear" | "block" | "leave"; conversation: Conversation }
  | { kind: "deleteMessage"; conversation: Conversation; message: ChatMessage }
  | null;

type PickerState = { kind: "newChat" } | { kind: "addMember" } | { kind: "forward"; message: ChatMessage } | null;

type UnreadMarker = { conversationId: string; messageId: string; count: number } | null;

const EMPTY_MESSAGES: ChatMessage[] = [];
const EMPTY_TYPING: string[] = [];
const DEFAULT_CONVERSATION = "c1";

function forwardDraft(m: ChatMessage): MessageDraft {
  const seed = Date.now();
  return {
    text: m.text,
    images: m.images?.map((img, i) => ({ ...img, id: `${img.id}-fw${seed}-${i}` })),
    file: m.file,
    voice: m.voice,
    link: m.link,
    contactId: m.contactId,
    location: m.location,
    forwarded: true,
  };
}

export default function ChatPage() {
  const t = useT();
  const { toast } = useToast();
  const isXl = useMediaQuery("(min-width: 1280px)");
  const conversations = useChatStore((s) => s.conversations);
  const allMessages = useChatStore((s) => s.messages);
  const typingMap = useChatStore((s) => s.typing);
  const activeId = useChatStore((s) => s.activeId);
  const store = useChatStore.getState();

  const [unreadMarker, setUnreadMarker] = React.useState<UnreadMarker>(null);
  const [infoOpen, setInfoOpen] = React.useState(() => window.matchMedia("(min-width: 1440px)").matches);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [matchIndex, setMatchIndex] = React.useState(0);
  const [replyTo, setReplyTo] = React.useState<ChatMessage | null>(null);
  const [editing, setEditing] = React.useState<ChatMessage | null>(null);
  const [lightboxImageId, setLightboxImageId] = React.useState<string | null>(null);
  const [call, setCall] = React.useState<"voice" | "video" | null>(null);
  const [confirm, setConfirm] = React.useState<ConfirmState>(null);
  const [picker, setPicker] = React.useState<PickerState>(null);
  const [jumpRequest, setJumpRequest] = React.useState<{ id: string; nonce: number } | null>(null);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const messages = activeId ? (allMessages[activeId] ?? EMPTY_MESSAGES) : EMPTY_MESSAGES;
  const typing = activeId ? (typingMap[activeId] ?? EMPTY_TYPING) : EMPTY_TYPING;

  const openConversation = React.useCallback((id: string) => {
    const state = useChatStore.getState();
    const conversation = state.conversations.find((c) => c.id === id);
    let marker: UnreadMarker = null;
    if (conversation && conversation.unread > 0) {
      const incoming = (state.messages[id] ?? []).filter((m) => m.senderId !== ME && !m.system);
      const first = incoming[Math.max(0, incoming.length - conversation.unread)];
      if (first) marker = { conversationId: id, messageId: first.id, count: conversation.unread };
    }
    setUnreadMarker((prev) => marker ?? (prev?.conversationId === id ? prev : null));
    state.setActive(id);
    setSearchOpen(false);
    setSearchQuery("");
    setReplyTo(null);
    setEditing(null);
  }, []);

  React.useEffect(() => {
    const state = useChatStore.getState();
    state.startAmbientActivity();
    if (!state.activeId && window.matchMedia("(min-width: 768px)").matches) {
      const fallback = state.conversations.find((c) => c.id === DEFAULT_CONVERSATION) ?? state.conversations[0];
      if (fallback) openConversation(fallback.id);
    }
    return () => useChatStore.getState().setActive(null);
  }, [openConversation]);

  const startChat = React.useCallback(
    (userId: string) => openConversation(useChatStore.getState().startConversation(userId)),
    [openConversation],
  );

  const matches = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return messages.filter((m) => !m.deleted && m.text?.toLowerCase().includes(q)).map((m) => m.id);
  }, [messages, searchQuery]);
  const currentMatch = matches.length ? Math.min(matchIndex, matches.length - 1) : -1;

  const lightboxItems = React.useMemo<LightboxItem[]>(
    () => messages.flatMap((m) => (m.deleted ? [] : (m.images ?? []).map((image) => ({ image, message: m })))),
    [messages],
  );
  const lightboxIndex = lightboxImageId ? lightboxItems.findIndex((i) => i.image.id === lightboxImageId) : -1;

  const notify = React.useCallback(
    (title: string, description?: string, tone: "success" | "info" = "success") => toast({ title, description, tone }),
    [toast],
  );

  const handlers = React.useMemo<MessageHandlers>(
    () => ({
      onReply: (m) => {
        setEditing(null);
        setReplyTo(m);
      },
      onEdit: (m) => {
        setReplyTo(null);
        setEditing(m);
      },
      onDelete: (m) => {
        const state = useChatStore.getState();
        const conversation = state.conversations.find((c) => c.id === state.activeId);
        if (conversation) setConfirm({ kind: "deleteMessage", conversation, message: m });
      },
      onForward: (m) => setPicker({ kind: "forward", message: m }),
      onCopy: (m) => {
        navigator.clipboard?.writeText(m.text ?? "").catch(() => undefined);
        notify(t("chat.toasts.copied"));
      },
      onReact: (m, emoji) => {
        const state = useChatStore.getState();
        if (state.activeId) state.toggleReaction(state.activeId, m.id, emoji);
      },
      onVote: (m, optionId) => {
        const state = useChatStore.getState();
        if (state.activeId) state.votePoll(state.activeId, m.id, optionId);
      },
      onOpenImage: (m, index) => setLightboxImageId(m.images?.[index]?.id ?? null),
      onDownload: (m) => notify(t("chat.toasts.downloadStarted"), m.file?.name ?? t("chat.toasts.readOnly"), "info"),
      onStartChat: startChat,
    }),
    [t, notify, startChat],
  );

  const handleAction = (conversation: Conversation, action: ConversationAction) => {
    const name = conversationTitle(conversation);
    switch (action) {
      case "pin":
        store.updateConversation(conversation.id, { pinned: !conversation.pinned });
        notify(conversation.pinned ? t("chat.toasts.unpinned") : t("chat.toasts.pinned"), name);
        break;
      case "mute":
        store.updateConversation(conversation.id, { muted: !conversation.muted });
        notify(conversation.muted ? t("chat.toasts.unmuted") : t("chat.toasts.muted"), name, "info");
        break;
      case "read":
        store.markRead(conversation.id);
        break;
      case "unread":
        store.markUnread(conversation.id);
        break;
      case "archive":
        store.updateConversation(conversation.id, { archived: !conversation.archived });
        notify(conversation.archived ? t("chat.toasts.unarchived") : t("chat.toasts.archived"), name, "info");
        break;
      case "block":
        if (conversation.blocked) {
          store.updateConversation(conversation.id, { blocked: false });
          notify(t("chat.toasts.unblocked", { name }));
        } else {
          setConfirm({ kind: "block", conversation });
        }
        break;
      case "export": {
        const file = exportConversation(conversation, allMessages[conversation.id] ?? [], t);
        notify(t("chat.toasts.exported"), t("chat.toasts.exportedDescription", { file }));
        break;
      }
      case "report":
        notify(t("chat.toasts.reported"), t("chat.toasts.reportedDescription"), "info");
        break;
      case "delete":
        setConfirm({ kind: "deleteChat", conversation });
        break;
      case "clear":
        setConfirm({ kind: "clear", conversation });
        break;
      case "leave":
        setConfirm({ kind: "leave", conversation });
        break;
    }
  };

  const runConfirm = () => {
    if (!confirm) return;
    const { conversation } = confirm;
    const name = conversationTitle(conversation);
    switch (confirm.kind) {
      case "deleteChat":
        store.deleteConversation(conversation.id);
        notify(t("chat.toasts.deleted"), name);
        break;
      case "clear":
        store.clearConversation(conversation.id);
        notify(t("chat.toasts.cleared"), name);
        break;
      case "block":
        store.updateConversation(conversation.id, { blocked: true });
        notify(t("chat.toasts.blocked", { name }));
        break;
      case "leave":
        store.leaveGroup(conversation.id);
        notify(t("chat.toasts.left", { name }), undefined, "info");
        break;
      case "deleteMessage":
        store.deleteMessage(conversation.id, confirm.message.id);
        break;
    }
    setConfirm(null);
  };

  const confirmCopy = confirm
    ? {
        deleteChat: {
          title: t("chat.confirm.deleteChatTitle"),
          description: t("chat.confirm.deleteChatDescription", { name: conversationTitle(confirm.conversation) }),
          confirmLabel: t("chat.confirm.deleteChatConfirm"),
        },
        clear: {
          title: t("chat.confirm.clearTitle"),
          description: t("chat.confirm.clearDescription", { name: conversationTitle(confirm.conversation) }),
          confirmLabel: t("chat.confirm.clearConfirm"),
        },
        block: {
          title: t("chat.confirm.blockTitle", { name: conversationTitle(confirm.conversation) }),
          description: t("chat.confirm.blockDescription"),
          confirmLabel: t("chat.confirm.blockConfirm"),
        },
        leave: {
          title: t("chat.confirm.leaveTitle", { name: conversationTitle(confirm.conversation) }),
          description: t("chat.confirm.leaveDescription"),
          confirmLabel: t("chat.confirm.leaveConfirm"),
        },
        deleteMessage: {
          title: t("chat.confirm.deleteMessageTitle"),
          description: t("chat.confirm.deleteMessageDescription"),
          confirmLabel: t("chat.confirm.deleteMessageConfirm"),
        },
      }[confirm.kind]
    : null;

  const userItem = (userId: string): PickerItem => {
    const user = getUser(userId)!;
    return {
      id: user.id,
      title: user.name,
      subtitle: t(`chat.titles.${user.title}`),
      avatar: <UserAvatar userId={user.id} size="md" />,
    };
  };

  const pickerConfig = (() => {
    if (!picker) return null;
    if (picker.kind === "forward") {
      return {
        title: t("chat.picker.forwardTitle"),
        description: t("chat.picker.forwardDescription"),
        searchPlaceholder: t("chat.picker.searchChats"),
        sectionLabel: t("chat.picker.chats"),
        items: conversations
          .filter((c) => !c.archived && !c.blocked && !c.left)
          .map<PickerItem>((c) => ({
            id: c.id,
            title: conversationTitle(c),
            subtitle: c.kind === "group" ? groupStatus(c, t) : t(`chat.titles.${getUser(c.userId)!.title}`),
            avatar: <ConversationAvatar conversation={c} size="md" />,
          })),
        onPick: (id: string) => {
          store.sendMessage(id, forwardDraft(picker.message));
          const target = conversations.find((c) => c.id === id);
          notify(t("chat.toasts.forwarded"), t("chat.toasts.forwardedDescription", { name: target ? conversationTitle(target) : "" }));
          setPicker(null);
        },
      };
    }
    if (picker.kind === "addMember" && active) {
      return {
        title: t("chat.picker.addMemberTitle"),
        description: t("chat.picker.addMemberDescription", { name: conversationTitle(active) }),
        searchPlaceholder: t("chat.picker.search"),
        sectionLabel: t("chat.picker.contacts"),
        items: CHAT_USERS.filter((u) => !active.memberIds.includes(u.id)).map((u) => userItem(u.id)),
        onPick: (id: string) => {
          store.addMember(active.id, id);
          notify(t("chat.toasts.memberAdded", { name: getUser(id)?.name ?? "" }));
          setPicker(null);
        },
      };
    }
    return {
      title: t("chat.picker.newChatTitle"),
      description: t("chat.picker.newChatDescription"),
      searchPlaceholder: t("chat.picker.search"),
      sectionLabel: t("chat.picker.contacts"),
      items: [...CHAT_USERS].sort((a, b) => a.name.localeCompare(b.name)).map((u) => userItem(u.id)),
      onPick: (id: string) => {
        startChat(id);
        setPicker(null);
      },
    };
  })();

  const closeCall = React.useCallback(() => setCall(null), []);
  const closeDrawerIfNeeded = () => {
    if (!isXl) setInfoOpen(false);
  };

  const openSearch = () => {
    setSearchOpen(true);
    closeDrawerIfNeeded();
  };

  const infoPanelProps = active
    ? {
        conversation: active,
        messages,
        onCall: (kind: "voice" | "video") => setCall(kind),
        onSearch: openSearch,
        onAction: (action: ConversationAction) => handleAction(active, action),
        onAddMember: () => setPicker({ kind: "addMember" }),
        onOpenImage: handlers.onOpenImage,
        onJumpTo: (id: string) => {
          setJumpRequest({ id, nonce: Date.now() });
          closeDrawerIfNeeded();
        },
        onStartChat: startChat,
      }
    : null;

  return (
    <div className="flex flex-col">
      <PageHeader title={t("chat.title")} description={t("chat.description")} className="hidden sm:flex" />

      <div className="flex h-[calc(100dvh-5.5rem)] min-h-[420px] overflow-hidden rounded-xl border bg-card shadow-card sm:h-[calc(100dvh-12rem)] lg:h-[calc(100dvh-13rem)]">
        <ConversationSidebar
          className={active ? "hidden md:flex" : "flex"}
          activeId={activeId}
          onSelect={openConversation}
          onAction={handleAction}
          onNewChat={() => setPicker({ kind: "newChat" })}
        />

        <section className={cn("min-w-0 flex-1 flex-col bg-background", active ? "flex" : "hidden md:flex")}>
          {active ? (
            <>
              <ThreadHeader
                conversation={active}
                typing={typing}
                infoOpen={infoOpen}
                searchOpen={searchOpen}
                onBack={() => store.setActive(null)}
                onToggleSearch={() => {
                  setSearchOpen((o) => !o);
                  setSearchQuery("");
                }}
                onToggleInfo={() => setInfoOpen((o) => !o)}
                onCall={setCall}
                onAction={(action) => handleAction(active, action)}
              />
              {searchOpen && (
                <ThreadSearchBar
                  query={searchQuery}
                  onQueryChange={(q) => {
                    setSearchQuery(q);
                    setMatchIndex(Number.MAX_SAFE_INTEGER);
                  }}
                  current={currentMatch + 1}
                  total={matches.length}
                  onPrevious={() => setMatchIndex(Math.max(0, currentMatch - 1))}
                  onNext={() => setMatchIndex(Math.min(matches.length - 1, currentMatch + 1))}
                  onClose={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                />
              )}
              <MessageList
                key={"list-" + active.id}
                conversation={active}
                messages={messages}
                typing={typing}
                unreadMarker={unreadMarker?.conversationId === active.id ? unreadMarker : null}
                searchQuery={searchOpen ? searchQuery : ""}
                activeMatchId={currentMatch >= 0 ? matches[currentMatch] : null}
                jumpRequest={jumpRequest}
                empty={
                  <EmptyThread
                    name={conversationTitle(active)}
                    onSuggestion={(text) => store.sendMessage(active.id, { text })}
                  />
                }
                {...handlers}
              />
              <Composer
                key={"composer-" + active.id}
                conversation={active}
                replyTo={replyTo}
                editing={editing}
                onCancelReply={() => setReplyTo(null)}
                onCancelEdit={() => setEditing(null)}
                onSend={(draft) => {
                  store.sendMessage(active.id, replyTo ? { ...draft, replyToId: replyTo.id } : draft);
                  setReplyTo(null);
                }}
                onSaveEdit={(text) => {
                  if (editing) store.editMessage(active.id, editing.id, text);
                  setEditing(null);
                }}
                onUnblock={() => handleAction(active, "block")}
              />
            </>
          ) : (
            <NoConversationSelected onNewChat={() => setPicker({ kind: "newChat" })} />
          )}
        </section>

        {infoPanelProps && infoOpen && isXl && (
          <aside className="flex w-80 shrink-0 flex-col border-s bg-card">
            <InfoPanel {...infoPanelProps} onClose={() => setInfoOpen(false)} className="h-full" />
          </aside>
        )}
      </div>

      <Offcanvas
        open={!!infoPanelProps && infoOpen && !isXl}
        onClose={() => setInfoOpen(false)}
        title={active?.kind === "group" ? t("chat.info.groupTitle") : t("chat.info.contactTitle")}
        size="sm"
        className="[&>div:nth-child(2)]:p-0"
      >
        {infoPanelProps && <InfoPanel {...infoPanelProps} />}
      </Offcanvas>

      {pickerConfig && (
        <PickerModal
          open
          onClose={() => setPicker(null)}
          title={pickerConfig.title}
          description={pickerConfig.description}
          searchPlaceholder={pickerConfig.searchPlaceholder}
          sectionLabel={pickerConfig.sectionLabel}
          items={pickerConfig.items}
          onPick={pickerConfig.onPick}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        title={confirmCopy?.title}
        description={confirmCopy?.description}
        confirmLabel={confirmCopy?.confirmLabel}
        cancelLabel={t("chat.confirm.cancel")}
      />

      {call && active && <CallModal conversation={active} kind={call} onClose={closeCall} />}

      {lightboxIndex >= 0 && (
        <Lightbox
          items={lightboxItems}
          index={lightboxIndex}
          onIndexChange={(i) => setLightboxImageId(lightboxItems[i]?.image.id ?? null)}
          onClose={() => setLightboxImageId(null)}
          onDownload={() => notify(t("chat.toasts.downloadStarted"), t("chat.toasts.readOnly"), "info")}
        />
      )}
    </div>
  );
}
