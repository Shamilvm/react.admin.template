import {
  ArrowLeft,
  Bell,
  BellOff,
  Download,
  Eraser,
  Info,
  MoreVertical,
  Phone,
  Search,
  ShieldBan,
  ShieldCheck,
  Trash2,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, type DropdownMenuItemDef } from "@/components/ui/dropdown-menu";
import { useT } from "@/i18n";
import type { Conversation } from "@/lib/mock/chat";
import { cn } from "@/lib/utils";
import { ConversationAvatar } from "./chat-avatar";
import type { ConversationAction } from "./conversation-item";
import { conversationTitle, getUser, groupStatus, presenceLabel, typingLabel } from "./helpers";

export interface ThreadHeaderProps {
  conversation: Conversation;
  typing: string[];
  infoOpen: boolean;
  searchOpen: boolean;
  onBack: () => void;
  onToggleSearch: () => void;
  onToggleInfo: () => void;
  onCall: (kind: "voice" | "video") => void;
  onAction: (action: ConversationAction) => void;
}

export function ThreadHeader({
  conversation,
  typing,
  infoOpen,
  searchOpen,
  onBack,
  onToggleSearch,
  onToggleInfo,
  onCall,
  onAction,
}: ThreadHeaderProps) {
  const t = useT();
  const user = getUser(conversation.userId);
  const typingText = typingLabel(typing, conversation, t);
  const status = typingText
    ? typingText
    : conversation.kind === "group"
      ? groupStatus(conversation, t)
      : user
        ? presenceLabel(user, t)
        : "";
  const online = conversation.kind === "direct" && user?.presence === "online";
  const callsDisabled = conversation.blocked || !!conversation.left;

  const menu: DropdownMenuItemDef[] = [
    { label: t("chat.header.search"), icon: <Search />, onClick: onToggleSearch },
    {
      label: conversation.muted ? t("chat.actions.unmute") : t("chat.actions.mute"),
      icon: conversation.muted ? <Bell /> : <BellOff />,
      onClick: () => onAction("mute"),
    },
    { label: t("chat.header.clear"), icon: <Eraser />, onClick: () => onAction("clear") },
    ...(conversation.kind === "direct"
      ? [
          {
            label: conversation.blocked ? t("chat.header.unblock") : t("chat.header.block"),
            icon: conversation.blocked ? <ShieldCheck /> : <ShieldBan />,
            onClick: () => onAction("block"),
          },
        ]
      : []),
    { label: t("chat.header.export"), icon: <Download />, onClick: () => onAction("export") },
    { separator: true },
    { label: t("chat.actions.delete"), icon: <Trash2 />, tone: "destructive", onClick: () => onAction("delete") },
  ];

  return (
    <header className="flex shrink-0 items-center gap-1 border-b bg-card px-2 py-2 sm:gap-2 sm:px-3">
      <Button variant="ghost" size="icon" className="shrink-0 md:hidden" onClick={onBack} aria-label={t("chat.header.back")}>
        <ArrowLeft />
      </Button>
      <button
        type="button"
        onClick={onToggleInfo}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 text-start transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t("chat.header.info")}
        aria-expanded={infoOpen}
      >
        <ConversationAvatar conversation={conversation} size="md" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{conversationTitle(conversation)}</span>
          <span
            className={cn(
              "block truncate text-xs",
              typingText ? "font-medium text-primary" : online ? "text-success" : "text-muted-foreground",
            )}
            aria-live="polite"
          >
            {status}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center">
        <Button
          variant="ghost"
          size="icon"
          className={cn("hidden sm:inline-flex", searchOpen && "bg-accent text-accent-foreground")}
          onClick={onToggleSearch}
          aria-label={t("chat.header.search")}
          aria-pressed={searchOpen}
          title={t("chat.header.search")}
        >
          <Search />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onCall("voice")} disabled={callsDisabled} aria-label={t("chat.header.voiceCall")} title={t("chat.header.voiceCall")}>
          <Phone />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onCall("video")} disabled={callsDisabled} aria-label={t("chat.header.videoCall")} title={t("chat.header.videoCall")}>
          <Video />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={cn("hidden sm:inline-flex", infoOpen && "bg-accent text-primary")}
          onClick={onToggleInfo}
          aria-label={t("chat.header.info")}
          aria-pressed={infoOpen}
          title={t("chat.header.info")}
        >
          <Info />
        </Button>
        <DropdownMenu
          bare
          align="right"
          ariaLabel={t("chat.header.more")}
          trigger={
            <span className="flex size-9 items-center justify-center rounded-md hover:bg-accent">
              <MoreVertical className="size-4" />
            </span>
          }
          items={menu}
        />
      </div>
    </header>
  );
}
