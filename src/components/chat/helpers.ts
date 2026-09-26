import type { TFunction } from "@/i18n";
import { CHAT_USERS, ME, type ChatMessage, type ChatUser, type Conversation } from "@/lib/mock/chat";
import { formatRelativeTime } from "@/lib/utils";
import { formatClock, formatDuration, formatFullDate } from "./format";

const USERS = new Map(CHAT_USERS.map((u) => [u.id, u]));

export const MY_PRESENCE = { online: "online", away: "away", busy: "busy", invisible: null } as const;

export const getUser = (id: string | undefined): ChatUser | undefined => (id ? USERS.get(id) : undefined);

export const firstName = (name: string) => name.split(" ")[0];

export const userName = (id: string, t: TFunction) => (id === ME ? t("chat.you") : (getUser(id)?.name ?? id));

export const conversationTitle = (c: Conversation) => (c.kind === "group" ? (c.name ?? "") : (getUser(c.userId)?.name ?? ""));

export const lastMessage = (list: ChatMessage[] | undefined) => list?.[list.length - 1];

export const hasText = (m: ChatMessage) => !m.deleted && !!m.text;

export function presenceLabel(user: ChatUser, t: TFunction) {
  if (user.presence === "online") return t("chat.presence.online");
  if (user.presence === "away") return t("chat.presence.away");
  return t("chat.presence.lastSeen", { time: formatRelativeTime(user.lastSeen) });
}

export function typingLabel(userIds: string[], conversation: Conversation, t: TFunction) {
  if (userIds.length === 0) return null;
  if (conversation.kind === "direct") return t("chat.typing");
  if (userIds.length > 1) return t("chat.typingSeveral");
  return t("chat.typingName", { name: firstName(getUser(userIds[0])?.name ?? "") });
}

export function groupStatus(conversation: Conversation, t: TFunction) {
  const online = conversation.memberIds.filter((id) => id === ME || getUser(id)?.presence === "online").length;
  return t("chat.groupStatus", {
    members: t("chat.members", { count: conversation.memberIds.length }),
    online: t("chat.onlineCount", { count: online }),
  });
}

export function systemText(m: ChatMessage, t: TFunction) {
  const sys = m.system!;
  const mine = sys.actorId === ME;
  const params = {
    actor: userName(sys.actorId, t),
    target: sys.targetId ? userName(sys.targetId, t) : "",
    name: sys.value ?? "",
  };
  switch (sys.event) {
    case "created":
      return t(mine ? "chat.system.createdYou" : "chat.system.created", params);
    case "added":
      return t(mine ? "chat.system.addedYou" : "chat.system.added", params);
    case "renamed":
      return t(mine ? "chat.system.renamedYou" : "chat.system.renamed", params);
    case "left":
      return t(mine ? "chat.system.leftYou" : "chat.system.left", params);
    case "joined":
      return t(mine ? "chat.system.joinedYou" : "chat.system.joined", params);
  }
}

export type PreviewKind = "text" | "photo" | "voice" | "file" | "link" | "contact" | "location" | "poll" | "deleted" | "system";

export function messagePreview(m: ChatMessage, t: TFunction): { kind: PreviewKind; text: string } {
  if (m.deleted) return { kind: "deleted", text: t("chat.preview.deleted") };
  if (m.system) return { kind: "system", text: systemText(m, t) };
  if (m.images?.length) {
    return {
      kind: "photo",
      text: m.text || (m.images.length > 1 ? t("chat.preview.photos", { count: m.images.length }) : t("chat.preview.photo")),
    };
  }
  if (m.voice) return { kind: "voice", text: t("chat.preview.voice", { duration: formatDuration(m.voice.duration) }) };
  if (m.file) return { kind: "file", text: m.file.name };
  if (m.contactId) return { kind: "contact", text: t("chat.preview.contact", { name: getUser(m.contactId)?.name ?? "" }) };
  if (m.location) return { kind: "location", text: `${t("chat.preview.location")} · ${m.location.name}` };
  if (m.poll) return { kind: "poll", text: t("chat.preview.poll", { question: m.poll.question }) };
  if (m.link) return { kind: "link", text: m.text ?? m.link.url };
  return { kind: "text", text: m.text ?? "" };
}

export function exportConversation(conversation: Conversation, messages: ChatMessage[], t: TFunction) {
  const title = conversationTitle(conversation);
  const lines = messages.map((m) => {
    const when = formatFullDate(m.createdAt);
    if (m.system) return `[${when}] ${systemText(m, t)}`;
    return `[${when}] ${userName(m.senderId, t)}: ${messagePreview(m, t).text}`;
  });
  const file = `${title.replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "") || "chat"}.txt`;
  const blob = new Blob(["\uFEFF", [title, "", ...lines].join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return file;
}

export const localTime = (user: ChatUser) => formatClock(new Date(), user.timeZone);

const URL_PATTERN = /(https?:\/\/[^\s]+)/g;

export const splitLinks = (text: string) =>
  text.split(URL_PATTERN).map((part, i) => ({ part, isLink: i % 2 === 1 }));

export function splitMatches(text: string, query: string) {
  const q = query.trim();
  if (!q) return [{ part: text, match: false }];
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text
    .split(new RegExp(`(${escaped})`, "gi"))
    .filter(Boolean)
    .map((part) => ({ part, match: part.toLowerCase() === q.toLowerCase() }));
}
