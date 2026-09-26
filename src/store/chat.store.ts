import { create } from "zustand";
import {
  AMBIENT_MESSAGES,
  AUTO_REPLIES,
  CHAT_USERS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_TYPING,
  ME,
  type ChatMessage,
  type Conversation,
  type MessageStatus,
  type MyStatus,
} from "@/lib/mock/chat";

export type MessageDraft = Omit<ChatMessage, "id" | "senderId" | "createdAt" | "status">;

const STATUS_RANK: Record<MessageStatus, number> = { sending: 0, sent: 1, delivered: 2, read: 3 };
const replyTimers = new Map<string, number[]>();
let ambientStarted = false;

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];

interface ChatState {
  conversations: Conversation[];
  messages: Record<string, ChatMessage[]>;
  typing: Record<string, string[]>;
  activeId: string | null;
  myStatus: MyStatus;
  recentEmoji: string[];
  setMyStatus: (status: MyStatus) => void;
  setActive: (id: string | null) => void;
  updateConversation: (id: string, patch: Partial<Conversation>) => void;
  markRead: (id: string) => void;
  markUnread: (id: string) => void;
  deleteConversation: (id: string) => void;
  clearConversation: (id: string) => void;
  startConversation: (userId: string) => string;
  sendMessage: (conversationId: string, draft: MessageDraft) => void;
  receiveMessage: (conversationId: string, senderId: string, draft: MessageDraft) => void;
  editMessage: (conversationId: string, messageId: string, text: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  toggleReaction: (conversationId: string, messageId: string, emoji: string) => void;
  votePoll: (conversationId: string, messageId: string, optionId: string) => void;
  addMember: (conversationId: string, userId: string) => void;
  leaveGroup: (conversationId: string) => void;
  pushRecentEmoji: (emoji: string) => void;
  startAmbientActivity: () => void;
}

export const useChatStore = create<ChatState>()((set, get) => {
  const patchMessages = (conversationId: string, fn: (list: ChatMessage[]) => ChatMessage[]) =>
    set((s) => ({ messages: { ...s.messages, [conversationId]: fn(s.messages[conversationId] ?? []) } }));

  const patchMessage = (conversationId: string, messageId: string, fn: (m: ChatMessage) => ChatMessage) =>
    patchMessages(conversationId, (list) => list.map((m) => (m.id === messageId ? fn(m) : m)));

  const advanceStatus = (conversationId: string, status: MessageStatus) =>
    patchMessages(conversationId, (list) =>
      list.map((m) =>
        m.senderId === ME && m.status && STATUS_RANK[m.status] < STATUS_RANK[status] ? { ...m, status } : m,
      ),
    );

  const setTyping = (conversationId: string, userIds: string[]) =>
    set((s) => ({ typing: { ...s.typing, [conversationId]: userIds } }));

  const scheduleReply = (conversationId: string) => {
    const conversation = get().conversations.find((c) => c.id === conversationId);
    if (!conversation || conversation.blocked || conversation.left) return;
    const others = conversation.memberIds.filter((id) => id !== ME);
    const online = others.filter((id) => CHAT_USERS.find((u) => u.id === id)?.presence === "online");
    const responder = conversation.kind === "direct" ? conversation.userId : pick(online.length ? online : others);
    if (!responder) return;

    replyTimers.get(conversationId)?.forEach((id) => window.clearTimeout(id));
    replyTimers.set(conversationId, [
      window.setTimeout(() => advanceStatus(conversationId, "delivered"), 900),
      window.setTimeout(() => {
        advanceStatus(conversationId, "read");
        setTyping(conversationId, [responder]);
      }, 1600),
      window.setTimeout(() => {
        get().receiveMessage(conversationId, responder, { text: pick(AUTO_REPLIES) });
        replyTimers.delete(conversationId);
      }, 1600 + 1500 + Math.random() * 700),
    ]);
  };

  return {
    conversations: INITIAL_CONVERSATIONS,
    messages: INITIAL_MESSAGES,
    typing: INITIAL_TYPING,
    activeId: null,
    myStatus: "online",
    recentEmoji: ["👍", "❤️", "😂", "🎉", "🔥", "🙏", "😍", "👀"],

    setMyStatus: (myStatus) => set({ myStatus }),

    setActive: (id) =>
      set((s) => ({
        activeId: id,
        conversations: id ? s.conversations.map((c) => (c.id === id ? { ...c, unread: 0 } : c)) : s.conversations,
      })),

    updateConversation: (id, patch) =>
      set((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),

    markRead: (id) => get().updateConversation(id, { unread: 0 }),

    markUnread: (id) =>
      set((s) => ({
        conversations: s.conversations.map((c) => (c.id === id ? { ...c, unread: Math.max(1, c.unread) } : c)),
      })),

    deleteConversation: (id) =>
      set((s) => {
        const messages = { ...s.messages };
        delete messages[id];
        return {
          conversations: s.conversations.filter((c) => c.id !== id),
          messages,
          activeId: s.activeId === id ? null : s.activeId,
        };
      }),

    clearConversation: (id) => set((s) => ({ messages: { ...s.messages, [id]: [] } })),

    startConversation: (userId) => {
      const existing = get().conversations.find((c) => c.kind === "direct" && c.userId === userId);
      if (existing) {
        if (existing.archived) get().updateConversation(existing.id, { archived: false });
        return existing.id;
      }
      const id = uid("c");
      const conversation: Conversation = {
        id,
        kind: "direct",
        userId,
        memberIds: [ME, userId],
        adminIds: [],
        createdAt: new Date().toISOString(),
        pinned: false,
        muted: false,
        archived: false,
        blocked: false,
        unread: 0,
      };
      set((s) => ({ conversations: [conversation, ...s.conversations], messages: { ...s.messages, [id]: [] } }));
      return id;
    },

    sendMessage: (conversationId, draft) => {
      const message: ChatMessage = {
        id: uid("m"),
        senderId: ME,
        createdAt: new Date().toISOString(),
        status: "sending",
        ...draft,
      };
      patchMessages(conversationId, (list) => [...list, message]);
      window.setTimeout(() => advanceStatus(conversationId, "sent"), 450);
      scheduleReply(conversationId);
    },

    receiveMessage: (conversationId, senderId, draft) => {
      if (!get().conversations.some((c) => c.id === conversationId)) return;
      const message: ChatMessage = { id: uid("m"), senderId, createdAt: new Date().toISOString(), ...draft };
      set((s) => ({
        messages: { ...s.messages, [conversationId]: [...(s.messages[conversationId] ?? []), message] },
        typing: { ...s.typing, [conversationId]: (s.typing[conversationId] ?? []).filter((id) => id !== senderId) },
        conversations:
          s.activeId === conversationId
            ? s.conversations
            : s.conversations.map((c) => (c.id === conversationId ? { ...c, unread: c.unread + 1 } : c)),
      }));
    },

    editMessage: (conversationId, messageId, text) =>
      patchMessage(conversationId, messageId, (m) => ({ ...m, text, edited: true, link: undefined })),

    deleteMessage: (conversationId, messageId) =>
      patchMessage(conversationId, messageId, (m) => ({
        id: m.id,
        senderId: m.senderId,
        createdAt: m.createdAt,
        deleted: true,
      })),

    toggleReaction: (conversationId, messageId, emoji) =>
      patchMessage(conversationId, messageId, (m) => {
        const reactions = (m.reactions ?? []).map((r) => ({ ...r, userIds: r.userIds.filter((id) => id !== ME) }));
        const hadIt = m.reactions?.some((r) => r.emoji === emoji && r.userIds.includes(ME));
        const existing = reactions.find((r) => r.emoji === emoji);
        if (!hadIt) {
          if (existing) existing.userIds.push(ME);
          else reactions.push({ emoji, userIds: [ME] });
        }
        return { ...m, reactions: reactions.filter((r) => r.userIds.length > 0) };
      }),

    votePoll: (conversationId, messageId, optionId) =>
      patchMessage(conversationId, messageId, (m) =>
        m.poll
          ? {
              ...m,
              poll: {
                ...m.poll,
                options: m.poll.options.map((o) => {
                  const votes = o.votes.filter((id) => id !== ME);
                  return o.id === optionId && !o.votes.includes(ME) ? { ...o, votes: [...votes, ME] } : { ...o, votes };
                }),
              },
            }
          : m,
      ),

    addMember: (conversationId, userId) => {
      get().updateConversation(conversationId, {
        memberIds: [...(get().conversations.find((c) => c.id === conversationId)?.memberIds ?? []), userId],
      });
      patchMessages(conversationId, (list) => [
        ...list,
        { id: uid("m"), senderId: ME, createdAt: new Date().toISOString(), system: { event: "added", actorId: ME, targetId: userId } },
      ]);
    },

    leaveGroup: (conversationId) => {
      const conversation = get().conversations.find((c) => c.id === conversationId);
      if (!conversation) return;
      replyTimers.get(conversationId)?.forEach((id) => window.clearTimeout(id));
      get().updateConversation(conversationId, {
        left: true,
        memberIds: conversation.memberIds.filter((id) => id !== ME),
        adminIds: conversation.adminIds.filter((id) => id !== ME),
      });
      setTyping(conversationId, []);
      patchMessages(conversationId, (list) => [
        ...list,
        { id: uid("m"), senderId: ME, createdAt: new Date().toISOString(), system: { event: "left", actorId: ME } },
      ]);
    },

    pushRecentEmoji: (emoji) =>
      set((s) => ({ recentEmoji: [emoji, ...s.recentEmoji.filter((e) => e !== emoji)].slice(0, 16) })),

    startAmbientActivity: () => {
      if (ambientStarted) return;
      ambientStarted = true;
      for (const item of AMBIENT_MESSAGES) {
        window.setTimeout(
          () => get().receiveMessage(item.conversationId, item.senderId, { text: item.text }),
          item.delay,
        );
      }
    },
  };
});
