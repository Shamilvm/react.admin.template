import * as React from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { useT } from "@/i18n";
import { ME, type ChatMessage, type ImageAttachment } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { UserAvatar } from "./chat-avatar";
import { formatFullDate } from "./format";
import { getUser } from "./helpers";
import { PhotoTile } from "./photo-tile";

export interface LightboxItem {
  image: ImageAttachment;
  message: ChatMessage;
}

export interface LightboxProps {
  items: LightboxItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onDownload: () => void;
}

export function Lightbox({ items, index, onIndexChange, onClose, onDownload }: LightboxProps) {
  const t = useT();
  const current = items[index];
  const total = items.length;
  const thumbsRef = React.useRef<HTMLDivElement>(null);

  const go = React.useCallback(
    (delta: number) => onIndexChange((index + delta + total) % total),
    [index, total, onIndexChange],
  );

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      else if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [go, onClose]);

  React.useEffect(() => {
    thumbsRef.current
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  if (!current) return null;
  const sender = current.message.senderId === ME ? t("chat.you") : (getUser(current.message.senderId)?.name ?? "");

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t("chat.lightbox.label")} className="fixed inset-0 z-[80] flex flex-col bg-black/95 text-white animate-fade-in">
      <div className="flex shrink-0 items-center gap-3 px-3 py-3 sm:px-5">
        <UserAvatar userId={current.message.senderId === ME ? undefined : current.message.senderId} name={sender} size="md" presence={null} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{sender}</p>
          <p className="truncate text-xs text-white/60">{formatFullDate(current.message.createdAt)}</p>
        </div>
        <span className="numeric hidden text-sm text-white/70 sm:inline">
          {t("chat.lightbox.counter", { current: formatNumber(index + 1), total: formatNumber(total) })}
        </span>
        <button
          type="button"
          onClick={onDownload}
          aria-label={t("chat.lightbox.download")}
          title={t("chat.lightbox.download")}
          className="flex size-10 items-center justify-center rounded-full hover:bg-white/10"
        >
          <Download className="size-5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("chat.lightbox.close")}
          title={t("chat.lightbox.close")}
          className="flex size-10 items-center justify-center rounded-full hover:bg-white/10"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20">
        <PhotoTile
          key={current.image.id}
          tone={current.image.tone}
          className="aspect-[4/3] max-h-full w-full max-w-4xl rounded-xl shadow-2xl animate-fade-in"
        />
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t("chat.lightbox.previous")}
              className="absolute start-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20 sm:start-5"
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t("chat.lightbox.next")}
              className="absolute end-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20 sm:end-5"
            >
              <ChevronRight className="size-6" />
            </button>
          </>
        )}
      </div>

      {current.message.text && (
        <p className="mx-auto max-w-2xl shrink-0 px-4 pt-3 text-center text-sm text-white/85" dir="auto">
          {current.message.text}
        </p>
      )}

      <div ref={thumbsRef} className="scrollbar-none flex shrink-0 justify-start gap-2 overflow-x-auto px-4 py-4 sm:justify-center">
        {items.map((item, i) => (
          <button
            key={item.image.id}
            type="button"
            data-index={i}
            onClick={() => onIndexChange(i)}
            aria-label={t("chat.message.openImage", { index: i + 1, total })}
            aria-current={i === index ? "true" : undefined}
            className={cn(
              "shrink-0 overflow-hidden rounded-md transition-all",
              i === index ? "ring-2 ring-white" : "opacity-50 hover:opacity-80",
            )}
          >
            <PhotoTile tone={item.image.tone} className="size-12 sm:size-14" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
