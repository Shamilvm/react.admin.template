import { BarChart3, Check, Download, ExternalLink, Globe, MapPin, MessageCircle, UserPlus } from "lucide-react";
import { useT } from "@/i18n";
import { ME, type FileAttachment, type ImageAttachment, type LinkPreview, type LocationShare, type Poll } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { UserAvatar } from "./chat-avatar";
import { fileColor, fileExtension, formatFileSize, toneGradient } from "./format";
import { getUser } from "./helpers";
import { PhotoTile } from "./photo-tile";

const surface = (mine: boolean) => (mine ? "bg-black/10 dark:bg-black/20" : "bg-muted/70");

export function ImageGrid({ images, onOpen }: { images: ImageAttachment[]; onOpen: (index: number) => void }) {
  const t = useT();
  const shown = images.slice(0, 4);
  const extra = images.length - shown.length;
  const layout =
    shown.length === 1
      ? "grid-cols-1"
      : shown.length === 3
        ? "grid-cols-2 grid-rows-2"
        : "grid-cols-2";

  return (
    <div className={cn("grid w-60 gap-0.5 overflow-hidden rounded-xl sm:w-72", layout)}>
      {shown.map((img, i) => (
        <button
          key={img.id}
          type="button"
          onClick={() => onOpen(i)}
          aria-label={t("chat.message.openImage", { index: i + 1, total: images.length })}
          className={cn(
            "group/img relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white",
            shown.length === 1 ? "aspect-[4/3]" : "aspect-square",
            shown.length === 3 && i === 0 && "row-span-2 aspect-auto",
          )}
        >
          <PhotoTile tone={img.tone} className="size-full transition-transform duration-300 group-hover/img:scale-105" />
          {extra > 0 && i === shown.length - 1 && (
            <span
              dir="ltr"
              className="numeric absolute inset-0 flex items-center justify-center bg-black/50 text-2xl font-semibold text-white"
              aria-label={t("chat.message.moreImages", { count: extra })}
            >
              +{formatNumber(extra)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function FileCard({ file, mine, onDownload }: { file: FileAttachment; mine: boolean; onDownload: () => void }) {
  const t = useT();
  const ext = fileExtension(file.name);
  return (
    <div className={cn("flex w-64 max-w-full items-center gap-3 rounded-xl p-2.5", surface(mine))}>
      <span
        className="relative flex h-11 w-9 shrink-0 items-end justify-center overflow-hidden rounded-md pb-1 text-[9px] font-bold uppercase text-white shadow-sm"
        style={{ background: fileColor(file.name) }}
        aria-hidden="true"
      >
        <span className="absolute end-0 top-0 size-3 rounded-es-md bg-white/35" />
        {ext.slice(0, 4)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium" dir="auto">{file.name}</span>
        <span className="numeric block text-xs opacity-70">
          {formatFileSize(file.size)} · <span className="uppercase">{ext}</span>
        </span>
      </span>
      <button
        type="button"
        onClick={onDownload}
        aria-label={t("chat.message.download", { name: file.name })}
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors",
          mine ? "border-primary-foreground/30 hover:bg-white/15" : "bg-card hover:bg-accent",
        )}
      >
        <Download className="size-4" />
      </button>
    </div>
  );
}

export function LinkCard({ link, mine }: { link: LinkPreview; mine: boolean }) {
  const t = useT();
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${t("chat.message.openLink")}: ${link.title}`}
      className={cn("mb-1 flex w-72 max-w-full gap-3 overflow-hidden rounded-lg border-s-4 p-2 transition-opacity hover:opacity-90", surface(mine), mine ? "border-primary-foreground/60" : "border-primary")}
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-md text-white" style={{ background: toneGradient(link.tone) }}>
        <Globe className="size-6" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[11px] font-medium uppercase opacity-70" dir="ltr">{link.domain}</span>
        <span className="line-clamp-1 text-sm font-semibold" dir="auto">{link.title}</span>
        <span className="line-clamp-2 text-xs opacity-80" dir="auto">{link.description}</span>
      </span>
    </a>
  );
}

export function ContactCard({ userId, mine, onMessage }: { userId: string; mine: boolean; onMessage: () => void }) {
  const t = useT();
  const user = getUser(userId);
  if (!user) return null;
  return (
    <div className={cn("w-60 max-w-full overflow-hidden rounded-xl", surface(mine))}>
      <div className="flex items-center gap-3 p-3">
        <UserAvatar userId={user.id} size="lg" presence={null} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="numeric truncate text-xs opacity-75" dir="ltr">{user.phone}</p>
        </div>
      </div>
      <div className={cn("grid grid-cols-2 border-t text-xs font-medium", mine ? "border-primary-foreground/20" : "border-border")}>
        <button type="button" onClick={onMessage} className="flex items-center justify-center gap-1.5 py-2 transition-colors hover:bg-black/5">
          <MessageCircle className="size-3.5" />
          {t("chat.message.sendMessageTo")}
        </button>
        <button
          type="button"
          className={cn("flex items-center justify-center gap-1.5 border-s py-2 transition-colors hover:bg-black/5", mine ? "border-primary-foreground/20" : "border-border")}
        >
          <UserPlus className="size-3.5" />
          {t("chat.message.addContact")}
        </button>
      </div>
    </div>
  );
}

export function LocationCard({ location, mine }: { location: LocationShare; mine: boolean }) {
  const t = useT();
  const href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location.name}, ${location.address}`)}`;
  return (
    <div className={cn("w-64 max-w-full overflow-hidden rounded-xl", surface(mine))}>
      <div
        className="relative h-28 bg-success/15"
        style={{
          backgroundImage:
            "linear-gradient(115deg, transparent 46%, hsl(var(--card) / 0.9) 46%, hsl(var(--card) / 0.9) 50%, transparent 50%), linear-gradient(20deg, transparent 60%, hsl(var(--card) / 0.8) 60%, hsl(var(--card) / 0.8) 63%, transparent 63%), repeating-linear-gradient(0deg, transparent 0 22px, hsl(var(--border)) 22px 23px), repeating-linear-gradient(90deg, transparent 0 22px, hsl(var(--border)) 22px 23px)",
        }}
        aria-hidden="true"
      >
        <span className="absolute start-[58%] top-[18%] h-10 w-16 rounded-lg bg-info/25" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="relative flex -translate-y-3 flex-col items-center">
            <MapPin className="relative size-8 fill-destructive text-white drop-shadow" />
            <span className="size-2.5 animate-ping rounded-full bg-destructive/50" />
          </span>
        </span>
      </div>
      <div className="flex items-center gap-2 p-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{location.name}</p>
          <p className="truncate text-xs opacity-75">{location.address}</p>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={t("chat.message.openMap")}
          title={t("chat.message.openMap")}
          className={cn("flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors", mine ? "border-primary-foreground/30 hover:bg-white/15" : "bg-card hover:bg-accent")}
        >
          <ExternalLink className="size-4" />
        </a>
      </div>
    </div>
  );
}

export function PollCard({ poll, mine, onVote }: { poll: Poll; mine: boolean; onVote: (optionId: string) => void }) {
  const t = useT();
  const total = poll.options.reduce((sum, o) => sum + o.votes.length, 0);
  return (
    <div className="w-64 max-w-full py-1">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide opacity-75">
        <BarChart3 className="size-3.5" />
        {t("chat.message.pollLabel")}
      </p>
      <p className="mt-1 font-semibold">{poll.question}</p>
      <p className="text-xs opacity-70">{t("chat.message.selectOne")}</p>
      <div className="mt-3 space-y-2.5" role="radiogroup" aria-label={poll.question}>
        {poll.options.map((o) => {
          const voted = o.votes.includes(ME);
          const share = total ? o.votes.length / total : 0;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={voted}
              onClick={() => onVote(o.id)}
              className="block w-full text-start"
            >
              <span className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                    voted
                      ? mine
                        ? "border-primary-foreground bg-primary-foreground text-primary"
                        : "border-primary bg-primary text-primary-foreground"
                      : "border-current opacity-60",
                  )}
                >
                  {voted && <Check className="size-2.5" strokeWidth={4} />}
                </span>
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                <span className="numeric shrink-0 text-xs opacity-75">{formatNumber(share, { style: "percent" })}</span>
              </span>
              <span className={cn("ms-6 mt-1 block h-1.5 overflow-hidden rounded-full", mine ? "bg-white/20" : "bg-muted")}>
                <span
                  className={cn("block h-full rounded-full transition-all duration-500", mine ? "bg-primary-foreground" : "bg-primary")}
                  style={{ width: `${share * 100}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <p className="numeric mt-2.5 text-xs opacity-70">{t("chat.message.votes", { count: total })}</p>
    </div>
  );
}
