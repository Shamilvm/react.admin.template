import * as React from "react";
import { Ban, Forward } from "lucide-react";
import { useT } from "@/i18n";
import { ME, type ChatMessage, type Conversation } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { UserAvatar } from "./chat-avatar";
import { formatClock, senderColor } from "./format";
import { getUser, messagePreview, splitLinks, splitMatches } from "./helpers";
import { ContactCard, FileCard, ImageGrid, LinkCard, LocationCard, PollCard } from "./message-attachments";
import { MessageToolbar } from "./message-toolbar";
import { PhotoTile } from "./photo-tile";
import { StatusTicks } from "./status-ticks";
import { VoiceMessage } from "./voice-message";

export interface MessageHandlers {
  onReply: (m: ChatMessage) => void;
  onEdit: (m: ChatMessage) => void;
  onDelete: (m: ChatMessage) => void;
  onForward: (m: ChatMessage) => void;
  onCopy: (m: ChatMessage) => void;
  onReact: (m: ChatMessage, emoji: string) => void;
  onVote: (m: ChatMessage, optionId: string) => void;
  onOpenImage: (m: ChatMessage, index: number) => void;
  onDownload: (m: ChatMessage) => void;
  onStartChat: (userId: string) => void;
}

export interface MessageItemProps extends MessageHandlers {
  message: ChatMessage;
  conversation: Conversation;
  first: boolean;
  last: boolean;
  replyTo?: ChatMessage;
  highlighted: boolean;
  searchQuery: string;
  activeMatch: boolean;
  onJumpTo: (id: string) => void;
}

const EMOJI_ONLY = /^(?=.*\p{Extended_Pictographic})(?:\p{Extended_Pictographic}|\u200d|\ufe0f|\s)+$/u;

function BubbleTail({ mine }: { mine: boolean }) {
  return (
    <svg
      viewBox="0 0 8 13"
      aria-hidden="true"
      className={cn(
        "absolute top-0 h-[13px] w-2",
        mine ? "-end-2 text-primary rtl:-scale-x-100" : "-start-2 -scale-x-100 text-card rtl:scale-x-100",
      )}
    >
      <path d="M0 0h8Q3 3 0 11z" fill="currentColor" />
    </svg>
  );
}

function MessageText({ text, query, activeMatch, mine }: { text: string; query: string; activeMatch: boolean; mine: boolean }) {
  return (
    <>
      {splitLinks(text).map(({ part, isLink }, i) =>
        isLink ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className={cn("break-all underline underline-offset-2", mine ? "decoration-primary-foreground/60" : "text-primary")}
          >
            {part}
          </a>
        ) : (
          splitMatches(part, query).map((chunk, j) =>
            chunk.match ? (
              <mark
                key={`${i}-${j}`}
                className={cn("rounded-sm px-0.5 text-inherit", activeMatch ? "bg-warning text-warning-foreground" : "bg-warning/40")}
              >
                {chunk.part}
              </mark>
            ) : (
              <React.Fragment key={`${i}-${j}`}>{chunk.part}</React.Fragment>
            ),
          )
        ),
      )}
    </>
  );
}

function Meta({ message, mine, overlay, className }: { message: ChatMessage; mine: boolean; overlay?: boolean; className?: string }) {
  const t = useT();
  return (
    <span
      className={cn(
        "numeric inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] leading-none",
        overlay
          ? "rounded-full bg-black/45 px-1.5 py-1 text-white"
          : mine
            ? "text-primary-foreground/75"
            : "text-muted-foreground",
        className,
      )}
    >
      {message.edited && <span>{t("chat.message.edited")}</span>}
      <time dateTime={message.createdAt}>{formatClock(message.createdAt)}</time>
      {mine && message.status && <StatusTicks status={message.status} variant={overlay ? "muted" : "bubble"} className={overlay ? "text-white" : undefined} />}
    </span>
  );
}

function ReplyQuote({ message, mine, onClick }: { message: ChatMessage; mine: boolean; onClick: () => void }) {
  const t = useT();
  const author = message.senderId === ME ? t("chat.you") : (getUser(message.senderId)?.name ?? "");
  const color = mine ? undefined : senderColor(message.senderId);
  const preview = messagePreview(message, t);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("chat.message.jumpToOriginal")}
      className={cn(
        "mb-1 flex w-full min-w-[10rem] items-center gap-2 overflow-hidden rounded-lg border-s-[3px] py-1.5 pe-1.5 ps-2 text-start text-xs transition-opacity hover:opacity-85",
        mine ? "border-primary-foreground/70 bg-black/10 dark:bg-black/20" : "bg-muted/70",
      )}
      style={color ? { borderInlineStartColor: color } : undefined}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold" style={color ? { color } : undefined}>
          {author}
        </span>
        <span dir="auto" className={cn("block truncate text-start opacity-80", message.deleted && "italic")}>{preview.text}</span>
      </span>
      {message.images?.[0] && <PhotoTile tone={message.images[0].tone} className="size-9 shrink-0 rounded-md" />}
    </button>
  );
}

export const MessageItem = React.memo(function MessageItem({
  message,
  conversation,
  first,
  last,
  replyTo,
  highlighted,
  searchQuery,
  activeMatch,
  onJumpTo,
  ...handlers
}: MessageItemProps) {
  const t = useT();
  const mine = message.senderId === ME;
  const isGroup = conversation.kind === "group";
  const sender = getUser(message.senderId);
  const imagesOnly = !!message.images?.length && !message.text;
  const hasCard = !!(message.voice || message.file || message.contactId || message.location || message.poll);
  const emojiOnly = !!message.text && message.text.length <= 8 && EMOJI_ONLY.test(message.text) && !hasCard && !message.images;
  const reactions = message.reactions ?? [];

  const bubbleShape = cn(
    "rounded-2xl",
    mine
      ? [first ? "rounded-se-none" : "rounded-se-md", !last && "rounded-ee-md"]
      : [first ? "rounded-ss-none" : "rounded-ss-md", !last && "rounded-es-md"],
  );

  return (
    <div
      data-message-id={message.id}
      className={cn("group/msg flex gap-2 px-3 sm:px-5", mine ? "justify-end" : "justify-start", first ? "mt-3" : "mt-0.5")}
    >
      {isGroup && !mine && (first ? <UserAvatar userId={message.senderId} size="sm" presence={null} className="mt-0.5" /> : <span className="w-7 shrink-0" />)}
      <div className={cn("flex min-w-0 max-w-[85%] flex-col sm:max-w-[75%] xl:max-w-[65%]", mine ? "items-end" : "items-start")}>
        <div className="relative max-w-full">
          {!message.deleted && (
            <MessageToolbar
              mine={mine}
              canCopy={!!message.text}
              canEdit={mine && !!message.text && !message.forwarded}
              onReact={(emoji) => handlers.onReact(message, emoji)}
              onReply={() => handlers.onReply(message)}
              onCopy={() => handlers.onCopy(message)}
              onForward={() => handlers.onForward(message)}
              onEdit={() => handlers.onEdit(message)}
              onDelete={() => handlers.onDelete(message)}
            />
          )}
          <div
            tabIndex={0}
            className={cn(
              "relative max-w-full text-sm shadow-sm outline-none transition-shadow duration-300 focus-visible:ring-2 focus-visible:ring-ring",
              bubbleShape,
              mine ? "bg-primary text-primary-foreground" : "bg-card text-card-foreground",
              imagesOnly ? "p-1" : "px-3 py-1.5",
              highlighted && "ring-4 ring-warning/60",
            )}
          >
            {first && <BubbleTail mine={mine} />}
            {isGroup && !mine && first && (
              <p className={cn("mb-0.5 truncate text-xs font-semibold", imagesOnly && "px-2 pt-1")} style={{ color: senderColor(message.senderId) }}>
                {sender?.name}
              </p>
            )}

            {message.deleted ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 italic opacity-75">
                <span className="flex items-center gap-1.5">
                  <Ban className="size-3.5" />
                  {mine ? t("chat.message.deletedByYou") : t("chat.message.deleted")}
                </span>
                <Meta message={message} mine={mine} className="ms-auto not-italic" />
              </p>
            ) : (
              <>
                {message.forwarded && (
                  <p className={cn("mb-0.5 flex items-center gap-1 text-[11px] italic opacity-75", imagesOnly && "px-2 pt-1")}>
                    <Forward className="size-3" />
                    {t("chat.message.forwarded")}
                  </p>
                )}
                {replyTo && <ReplyQuote message={replyTo} mine={mine} onClick={() => onJumpTo(replyTo.id)} />}
                {message.images && message.images.length > 0 && (
                  <div className="relative">
                    <ImageGrid images={message.images} onOpen={(i) => handlers.onOpenImage(message, i)} />
                    {imagesOnly && <Meta message={message} mine={mine} overlay className="absolute bottom-1.5 end-1.5" />}
                  </div>
                )}
                {message.voice && <VoiceMessage voice={message.voice} mine={mine} />}
                {message.file && <FileCard file={message.file} mine={mine} onDownload={() => handlers.onDownload(message)} />}
                {message.contactId && (
                  <ContactCard userId={message.contactId} mine={mine} onMessage={() => handlers.onStartChat(message.contactId!)} />
                )}
                {message.location && <LocationCard location={message.location} mine={mine} />}
                {message.poll && <PollCard poll={message.poll} mine={mine} onVote={(id) => handlers.onVote(message, id)} />}
                {message.link && <LinkCard link={message.link} mine={mine} />}
                {message.text ? (
                  <div className={cn("flex flex-wrap items-end gap-x-2 gap-y-0.5", message.images && "px-1.5 pb-0.5 pt-1")}>
                    <p
                      dir="auto"
                      className={cn(
                        "min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]",
                        emojiOnly && "py-0.5 text-3xl leading-tight",
                      )}
                    >
                      <MessageText text={message.text} query={searchQuery} activeMatch={activeMatch} mine={mine} />
                    </p>
                    <Meta message={message} mine={mine} className="ms-auto translate-y-0.5" />
                  </div>
                ) : (
                  !imagesOnly && (
                    <div className="flex justify-end pb-0.5">
                      <Meta message={message} mine={mine} />
                    </div>
                  )
                )}
              </>
            )}
          </div>
        </div>

        {reactions.length > 0 && (
          <div className={cn("relative z-10 -mt-1.5 flex flex-wrap gap-1 px-2", mine ? "justify-end" : "justify-start")}>
            {reactions.map((r) => {
              const reacted = r.userIds.includes(ME);
              return (
                <button
                  key={r.emoji}
                  type="button"
                  onClick={() => handlers.onReact(message, r.emoji)}
                  aria-pressed={reacted}
                  aria-label={t("chat.message.reactionCount", { count: r.userIds.length, emoji: r.emoji })}
                  className={cn(
                    "numeric inline-flex h-6 items-center gap-1 rounded-full border px-1.5 text-xs shadow-sm transition-colors",
                    reacted ? "border-primary/40 bg-primary/10 text-primary" : "bg-card hover:bg-accent",
                  )}
                >
                  <span className="text-sm leading-none">{r.emoji}</span>
                  <span className="font-medium">{formatNumber(r.userIds.length)}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
