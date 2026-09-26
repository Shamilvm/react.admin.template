import * as React from "react";
import {
  Bell,
  BellOff,
  Clock,
  Flag,
  Globe,
  LogOut,
  Mail,
  Phone,
  Search,
  ShieldBan,
  ShieldCheck,
  Trash2,
  UserPlus,
  Video,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { ME, type ChatMessage, type Conversation } from "@/lib/mock/chat";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useChatStore } from "@/store/chat.store";
import { ConversationAvatar, UserAvatar } from "./chat-avatar";
import type { ConversationAction } from "./conversation-item";
import { fileColor, fileExtension, formatFileSize, toneGradient } from "./format";
import { MY_PRESENCE, conversationTitle, getUser, groupStatus, localTime, presenceLabel } from "./helpers";
import { PhotoTile } from "./photo-tile";

type MediaTab = "media" | "files" | "links";

export interface InfoPanelProps {
  conversation: Conversation;
  messages: ChatMessage[];
  onClose?: () => void;
  onCall: (kind: "voice" | "video") => void;
  onSearch: () => void;
  onAction: (action: ConversationAction) => void;
  onAddMember: () => void;
  onOpenImage: (m: ChatMessage, index: number) => void;
  onJumpTo: (id: string) => void;
  onStartChat: (userId: string) => void;
  className?: string;
}

function Section({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border-t px-4 py-4", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-1.5">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <div className="truncate text-sm">{children}</div>
      </div>
    </div>
  );
}

export function InfoPanel({
  conversation,
  messages,
  onClose,
  onCall,
  onSearch,
  onAction,
  onAddMember,
  onOpenImage,
  onJumpTo,
  onStartChat,
  className,
}: InfoPanelProps) {
  const t = useT();
  const me = useAuthStore((s) => s.user);
  const myStatus = useChatStore((s) => s.myStatus);
  const [tab, setTab] = React.useState<MediaTab>("media");
  const user = getUser(conversation.userId);
  const isGroup = conversation.kind === "group";
  const callsDisabled = conversation.blocked || !!conversation.left;

  const media = React.useMemo(
    () => messages.flatMap((m) => (m.deleted ? [] : (m.images ?? []).map((image, index) => ({ m, image, index })))).reverse(),
    [messages],
  );
  const files = React.useMemo(() => messages.filter((m) => m.file && !m.deleted).reverse(), [messages]);
  const links = React.useMemo(() => messages.filter((m) => m.link && !m.deleted).reverse(), [messages]);
  const counts: Record<MediaTab, number> = { media: media.length, files: files.length, links: links.length };

  const members = React.useMemo(
    () =>
      [...conversation.memberIds].sort((a, b) => {
        const rank = (id: string) => (id === ME ? 0 : conversation.adminIds.includes(id) ? 1 : 2);
        return rank(a) - rank(b);
      }),
    [conversation.memberIds, conversation.adminIds],
  );

  const quickActions = [
    { id: "call", icon: <Phone />, label: t("chat.info.quick.call"), onClick: () => onCall("voice"), disabled: callsDisabled },
    { id: "video", icon: <Video />, label: t("chat.info.quick.video"), onClick: () => onCall("video"), disabled: callsDisabled },
    { id: "search", icon: <Search />, label: t("chat.info.quick.search"), onClick: onSearch },
    {
      id: "mute",
      icon: conversation.muted ? <Bell /> : <BellOff />,
      label: conversation.muted ? t("chat.info.quick.unmute") : t("chat.info.quick.mute"),
      onClick: () => onAction("mute"),
    },
  ];

  const emptyText = { media: t("chat.info.noMedia"), files: t("chat.info.noFiles"), links: t("chat.info.noLinks") }[tab];

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      {onClose && (
        <div className="flex h-[3.75rem] shrink-0 items-center justify-between gap-2 border-b px-4">
          <h2 className="text-sm font-semibold">{isGroup ? t("chat.info.groupTitle") : t("chat.info.contactTitle")}</h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("chat.info.close")}>
            <X />
          </Button>
        </div>
      )}

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto">
        <div className="relative px-4 pb-4 pt-6 text-center">
          <div
            className="absolute inset-x-0 top-0 h-20 opacity-15"
            style={{ background: isGroup ? toneGradient(conversation.tone ?? 0) : "hsl(var(--primary))" }}
            aria-hidden="true"
          />
          <ConversationAvatar conversation={conversation} size="2xl" className="relative rounded-full ring-4 ring-card" />
          <h3 className="mt-3 break-words text-lg font-semibold">{conversationTitle(conversation)}</h3>
          <p className="text-sm text-muted-foreground">
            {isGroup ? groupStatus(conversation, t) : user ? t(`chat.titles.${user.title}`) : ""}
          </p>
          {!isGroup && user && (
            <p className={cn("mt-1 text-xs", user.presence === "online" ? "text-success" : "text-muted-foreground")}>
              {presenceLabel(user, t)}
            </p>
          )}

          <div className="mt-4 grid grid-cols-4 gap-2">
            {quickActions.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={a.onClick}
                disabled={a.disabled}
                className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl border bg-card px-1 py-2.5 text-[11px] font-medium transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-50"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary [&_svg]:size-4">{a.icon}</span>
                <span className="max-w-full truncate">{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        {isGroup ? (
          <Section title={t("chat.info.about")}>
            <p className="text-sm leading-relaxed">{conversation.description ? t(`chat.groups.${conversation.description}`) : ""}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {t("chat.info.createdOn", { date: formatDate(conversation.createdAt, { year: "numeric", month: "long", day: "numeric" }) })}
            </p>
          </Section>
        ) : (
          user && (
            <Section>
              <DetailRow icon={<Mail />} label={t("chat.info.email")}>
                <a href={`mailto:${user.email}`} className="text-primary hover:underline" dir="ltr">
                  {user.email}
                </a>
              </DetailRow>
              <DetailRow icon={<Phone />} label={t("chat.info.phone")}>
                <a href={`tel:${user.phone.replace(/\s/g, "")}`} className="numeric hover:underline" dir="ltr">
                  {user.phone}
                </a>
              </DetailRow>
              <DetailRow icon={<Clock />} label={t("chat.info.timezone")}>
                {t("chat.info.localTime", { time: localTime(user) })}
              </DetailRow>
            </Section>
          )
        )}

        <Section className="space-y-4">
          <Switch
            checked={conversation.muted}
            onCheckedChange={() => onAction("mute")}
            label={t("chat.info.notifications")}
            description={t("chat.info.notificationsHint")}
          />
          <Switch
            checked={conversation.pinned}
            onCheckedChange={() => onAction("pin")}
            label={t("chat.info.pinChat")}
            description={t("chat.info.pinChatHint")}
          />
        </Section>

        <Section title={t("chat.info.sharedMedia")}>
          <Tabs
            active={tab}
            onChange={(id) => setTab(id as MediaTab)}
            className="mb-3 [&>button]:flex-1 [&>button]:justify-center [&>button]:px-2 [&>button]:text-xs"
            tabs={(["media", "files", "links"] as MediaTab[]).map((id) => ({
              id,
              label: t(`chat.info.${id}`),
              badge: <span className="numeric rounded-full bg-muted px-1.5 text-[10px] leading-4 text-muted-foreground">{formatNumber(counts[id])}</span>,
            }))}
          />
          {counts[tab] === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">{emptyText}</p>
          ) : tab === "media" ? (
            <div className="grid grid-cols-3 gap-1.5">
              {media.slice(0, 9).map(({ m, image, index }) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => onOpenImage(m, index)}
                  aria-label={t("chat.message.photoAlt")}
                  className="overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <PhotoTile tone={image.tone} className="aspect-square transition-transform hover:scale-105" />
                </button>
              ))}
            </div>
          ) : tab === "files" ? (
            <ul className="space-y-1">
              {files.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onJumpTo(m.id)} className="flex w-full items-center gap-3 rounded-lg p-1.5 text-start hover:bg-muted/60">
                    <span
                      className="flex h-9 w-8 shrink-0 items-center justify-center rounded-md text-[8px] font-bold uppercase text-white"
                      style={{ background: fileColor(m.file!.name) }}
                    >
                      {fileExtension(m.file!.name).slice(0, 4)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{m.file!.name}</span>
                      <span className="numeric block text-xs text-muted-foreground">
                        {formatFileSize(m.file!.size)} · {formatDate(m.createdAt, { month: "short", day: "numeric" })}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="space-y-1">
              {links.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onJumpTo(m.id)} className="flex w-full items-center gap-3 rounded-lg p-1.5 text-start hover:bg-muted/60">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md text-white" style={{ background: toneGradient(m.link!.tone) }}>
                      <Globe className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{m.link!.title}</span>
                      <span className="block truncate text-xs text-muted-foreground" dir="ltr">{m.link!.domain}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {isGroup && (
          <Section
            title={`${t("chat.info.membersTitle")} · ${formatNumber(conversation.memberIds.length)}`}
            action={
              !conversation.left && (
                <Button variant="outline" size="sm" onClick={onAddMember}>
                  <UserPlus />
                  {t("chat.info.addMember")}
                </Button>
              )
            }
          >
            <ul className="space-y-0.5">
              {members.map((id) => {
                const member = getUser(id);
                const isMe = id === ME;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      disabled={isMe}
                      onClick={() => onStartChat(id)}
                      className="flex w-full items-center gap-3 rounded-lg p-1.5 text-start transition-colors hover:bg-muted/60 disabled:pointer-events-none"
                    >
                      <UserAvatar
                        userId={isMe ? undefined : id}
                        name={isMe ? (me?.name ?? t("chat.you")) : undefined}
                        src={isMe ? me?.avatarUrl : undefined}
                        presence={isMe ? MY_PRESENCE[myStatus] : undefined}
                        size="md"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{isMe ? t("chat.you") : member?.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {member ? t(`chat.titles.${member.title}`) : t(`chat.presence.${myStatus}`)}
                        </span>
                      </span>
                      {conversation.adminIds.includes(id) && <Badge variant="default" className="text-[10px]">{t("chat.info.admin")}</Badge>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        <Section className="space-y-0.5 pb-6">
          {!isGroup && (
            <button
              type="button"
              onClick={() => onAction("block")}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              {conversation.blocked ? <ShieldCheck className="size-4" /> : <ShieldBan className="size-4" />}
              {conversation.blocked ? t("chat.info.unblock") : t("chat.info.block")}
            </button>
          )}
          <button
            type="button"
            onClick={() => onAction("report")}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <Flag className="size-4" />
            {t("chat.info.report")}
          </button>
          {isGroup && !conversation.left && (
            <button
              type="button"
              onClick={() => onAction("leave")}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="size-4" />
              {t("chat.info.leave")}
            </button>
          )}
          <button
            type="button"
            onClick={() => onAction("delete")}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="size-4" />
            {t("chat.info.deleteChat")}
          </button>
        </Section>
      </div>
    </div>
  );
}
