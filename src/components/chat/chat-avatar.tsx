import { Code2, Megaphone, Palette, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { Conversation, Presence } from "@/lib/mock/chat";
import { cn } from "@/lib/utils";
import { toneGradient } from "./format";
import { getUser } from "./helpers";

type Size = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const SIZE_CLASSES: Record<Size, string> = {
  xs: "size-6",
  sm: "size-7",
  md: "size-9",
  lg: "size-11",
  xl: "size-14",
  "2xl": "size-20 text-2xl",
  "3xl": "size-28 text-4xl",
};

const DOT_CLASSES: Record<Size, string> = {
  xs: "size-2",
  sm: "size-2",
  md: "size-2.5",
  lg: "size-3",
  xl: "size-3.5",
  "2xl": "size-4 bottom-1 end-1",
  "3xl": "size-5 bottom-2 end-2",
};

const ICON_CLASSES: Record<Size, string> = {
  xs: "size-3",
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
  xl: "size-6",
  "2xl": "size-8",
  "3xl": "size-12",
};

const GROUP_ICONS = { palette: Palette, code: Code2, megaphone: Megaphone };

export function PresenceDot({ presence, size = "md", className }: { presence: Presence | "busy"; size?: Size; className?: string }) {
  if (presence === "offline") return null;
  return (
    <span
      className={cn(
        "absolute bottom-0 end-0 rounded-full ring-2 ring-card",
        DOT_CLASSES[size],
        presence === "online" && "bg-success",
        presence === "away" && "bg-warning",
        presence === "busy" && "bg-destructive",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function UserAvatar({
  userId,
  name,
  src,
  size = "md",
  presence,
  className,
}: {
  userId?: string;
  name?: string;
  src?: string;
  size?: Size;
  presence?: Presence | "busy" | null;
  className?: string;
}) {
  const user = getUser(userId);
  const status = presence === undefined ? user?.presence : presence;
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <Avatar
        name={name ?? user?.name}
        src={src}
        size={size === "2xl" || size === "3xl" ? "xl" : size}
        className={size === "2xl" || size === "3xl" ? SIZE_CLASSES[size] : undefined}
      />
      {status && <PresenceDot presence={status} size={size} />}
    </span>
  );
}

export function ConversationAvatar({
  conversation,
  size = "md",
  showPresence = true,
  className,
}: {
  conversation: Conversation;
  size?: Size;
  showPresence?: boolean;
  className?: string;
}) {
  if (conversation.kind === "direct") {
    return (
      <UserAvatar
        userId={conversation.userId}
        size={size}
        presence={showPresence && !conversation.blocked ? undefined : null}
        className={className}
      />
    );
  }
  const Icon = conversation.icon ? GROUP_ICONS[conversation.icon] : Users;
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full text-white shadow-inner",
        SIZE_CLASSES[size],
        className,
      )}
      style={{ background: toneGradient(conversation.tone ?? 0) }}
      aria-hidden="true"
    >
      <Icon className={ICON_CLASSES[size]} />
    </span>
  );
}
