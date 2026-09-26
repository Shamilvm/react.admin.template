import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  BarChart3,
  Ban,
  Bell,
  BellOff,
  CheckCheck,
  CircleDot,
  FileText,
  Image as ImageIcon,
  Link2,
  MapPin,
  Mic,
  MoreHorizontal,
  Pin,
  PinOff,
  Trash2,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Popover, PopoverItem, PopoverSeparator } from "@/components/ui/popover";
import { useT } from "@/i18n";
import { ME, type ChatMessage, type Conversation } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { ConversationAvatar } from "./chat-avatar";
import { formatListTime } from "./format";
import { conversationTitle, firstName, getUser, messagePreview, typingLabel, type PreviewKind } from "./helpers";
import { StatusTicks } from "./status-ticks";

export type ConversationAction =
  | "pin"
  | "mute"
  | "read"
  | "unread"
  | "archive"
  | "delete"
  | "clear"
  | "block"
  | "export"
  | "report"
  | "leave";

const PREVIEW_ICONS: Partial<Record<PreviewKind, LucideIcon>> = {
  photo: ImageIcon,
  voice: Mic,
  file: FileText,
  link: Link2,
  contact: UserRound,
  location: MapPin,
  poll: BarChart3,
  deleted: Ban,
};

export interface ConversationItemProps {
  conversation: Conversation;
  last?: ChatMessage;
  typing: string[];
  active: boolean;
  onSelect: () => void;
  onAction: (action: ConversationAction) => void;
}

export function ConversationItem({ conversation, last, typing, active, onSelect, onAction }: ConversationItemProps) {
  const t = useT();
  const rowRef = React.useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const title = conversationTitle(conversation);
  const typingText = typingLabel(typing, conversation, t);
  const preview = last ? messagePreview(last, t) : null;
  const PreviewIcon = preview ? PREVIEW_ICONS[preview.kind] : undefined;
  const mine = last?.senderId === ME && !last.system;
  const unread = conversation.unread;
  const prefix =
    !last || last.system || last.deleted
      ? null
      : mine
        ? t("chat.youPrefix")
        : conversation.kind === "group"
          ? t("chat.senderPrefix", { name: firstName(getUser(last.senderId)?.name ?? "") })
          : null;

  const act = (action: ConversationAction) => {
    setMenuOpen(false);
    onAction(action);
  };

  return (
    <div
      ref={rowRef}
      className="group relative"
      onContextMenu={(e) => {
        e.preventDefault();
        setMenuOpen(true);
      }}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active ? "bg-primary/10" : "hover:bg-muted/60",
        )}
      >
        <ConversationAvatar conversation={conversation} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className={cn("truncate text-sm", unread ? "font-semibold" : "font-medium")}>{title}</p>
            {conversation.muted && (
              <BellOff className="size-3.5 shrink-0 text-muted-foreground" aria-label={t("chat.sidebar.mutedLabel")} role="img" />
            )}
            {last && (
              <span
                className={cn(
                  "numeric ms-auto shrink-0 text-[11px] transition-opacity",
                  unread && !conversation.muted ? "font-semibold text-primary" : "text-muted-foreground",
                  menuOpen ? "opacity-0" : "[@media(hover:hover)]:group-hover:opacity-0",
                )}
              >
                {formatListTime(last.createdAt, t)}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <p className="flex min-w-0 flex-1 items-center gap-1 text-xs text-muted-foreground">
              {typingText ? (
                <span className="truncate font-medium text-primary">{typingText}</span>
              ) : preview ? (
                <>
                  {mine && last?.status && <StatusTicks status={last.status} />}
                  {prefix && <span className="shrink-0 font-medium text-foreground/80">{prefix}</span>}
                  {PreviewIcon && <PreviewIcon className="size-3.5 shrink-0" aria-hidden="true" />}
                  <span dir="auto" className={cn("truncate", preview.kind === "deleted" && "italic", unread > 0 && "text-foreground/90")}>
                    {preview.text}
                  </span>
                </>
              ) : (
                <span className="truncate italic">{t("chat.preview.noMessages")}</span>
              )}
            </p>
            {conversation.pinned && (
              <Pin className="size-3.5 shrink-0 rotate-45 text-muted-foreground" aria-label={t("chat.sidebar.pinnedLabel")} role="img" />
            )}
            {unread > 0 && (
              <span
                className={cn(
                  "numeric flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold",
                  conversation.muted ? "bg-muted-foreground/25 text-foreground" : "bg-primary text-primary-foreground",
                )}
                aria-label={t("chat.unreadCount", { count: unread })}
              >
                {formatNumber(unread)}
              </span>
            )}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        aria-label={t("chat.sidebar.conversationActions", { name: title })}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        className={cn(
          "absolute end-2 top-2 flex size-6 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0 [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:opacity-100",
        )}
      >
        <MoreHorizontal className="size-3.5" />
      </button>

      <Popover open={menuOpen} onOpenChange={setMenuOpen} anchorRef={rowRef} align="end" className="w-52" aria-label={t("chat.sidebar.conversationActions", { name: title })}>
        <div role="menu">
          <PopoverItem icon={conversation.pinned ? <PinOff /> : <Pin />} onClick={() => act("pin")}>
            {conversation.pinned ? t("chat.actions.unpin") : t("chat.actions.pin")}
          </PopoverItem>
          <PopoverItem icon={conversation.muted ? <Bell /> : <BellOff />} onClick={() => act("mute")}>
            {conversation.muted ? t("chat.actions.unmute") : t("chat.actions.mute")}
          </PopoverItem>
          <PopoverItem icon={unread ? <CheckCheck /> : <CircleDot />} onClick={() => act(unread ? "read" : "unread")}>
            {unread ? t("chat.actions.markRead") : t("chat.actions.markUnread")}
          </PopoverItem>
          <PopoverItem icon={conversation.archived ? <ArchiveRestore /> : <Archive />} onClick={() => act("archive")}>
            {conversation.archived ? t("chat.actions.unarchive") : t("chat.actions.archive")}
          </PopoverItem>
          <PopoverSeparator />
          <PopoverItem
            icon={<Trash2 className="text-destructive" />}
            onClick={() => act("delete")}
            className="text-destructive hover:bg-destructive/10 focus-visible:bg-destructive/10"
          >
            {t("chat.actions.delete")}
          </PopoverItem>
        </div>
      </Popover>
    </div>
  );
}
