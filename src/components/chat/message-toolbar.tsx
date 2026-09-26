import * as React from "react";
import { Copy, Forward, Pencil, Reply, SmilePlus, Trash2 } from "lucide-react";
import { Popover } from "@/components/ui/popover";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { QUICK_REACTIONS } from "./emoji-data";

export interface MessageToolbarProps {
  mine: boolean;
  canCopy: boolean;
  canEdit: boolean;
  onReact: (emoji: string) => void;
  onReply: () => void;
  onCopy: () => void;
  onForward: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function ToolButton({ label, onClick, children, buttonRef, className }: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  buttonRef?: React.Ref<HTMLButtonElement>;
  className?: string;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function MessageToolbar({ mine, canCopy, canEdit, onReact, onReply, onCopy, onForward, onEdit, onDelete }: MessageToolbarProps) {
  const t = useT();
  const reactRef = React.useRef<HTMLButtonElement>(null);
  const [reactOpen, setReactOpen] = React.useState(false);

  return (
    <div
      role="toolbar"
      aria-label={t("chat.actions.messageActions")}
      className={cn(
        "absolute bottom-[calc(100%-0.25rem)] z-20 flex items-center gap-0.5 rounded-full border bg-popover p-0.5 shadow-raised transition-opacity",
        mine ? "end-1" : "start-1",
        reactOpen
          ? "opacity-100"
          : "pointer-events-none opacity-0 group-focus-within/msg:pointer-events-auto group-focus-within/msg:opacity-100 [@media(hover:hover)]:group-hover/msg:pointer-events-auto [@media(hover:hover)]:group-hover/msg:opacity-100",
      )}
    >
      <ToolButton buttonRef={reactRef} label={t("chat.actions.react")} onClick={() => setReactOpen((o) => !o)}>
        <SmilePlus />
      </ToolButton>
      <ToolButton label={t("chat.actions.reply")} onClick={onReply}>
        <Reply />
      </ToolButton>
      {canCopy && (
        <ToolButton label={t("chat.actions.copy")} onClick={onCopy}>
          <Copy />
        </ToolButton>
      )}
      <ToolButton label={t("chat.actions.forward")} onClick={onForward}>
        <Forward />
      </ToolButton>
      {canEdit && (
        <ToolButton label={t("chat.actions.edit")} onClick={onEdit}>
          <Pencil />
        </ToolButton>
      )}
      {mine && (
        <ToolButton label={t("chat.actions.deleteMessage")} onClick={onDelete} className="hover:bg-destructive/10 hover:text-destructive">
          <Trash2 />
        </ToolButton>
      )}
      <Popover open={reactOpen} onOpenChange={setReactOpen} anchorRef={reactRef} align={mine ? "end" : "start"} className="rounded-full p-1" aria-label={t("chat.actions.react")}>
        <div className="flex items-center gap-0.5">
          {QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                onReact(emoji);
                setReactOpen(false);
              }}
              aria-label={t("chat.message.reactWith", { emoji })}
              className="flex size-9 items-center justify-center rounded-full text-xl transition-transform hover:scale-125 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {emoji}
            </button>
          ))}
        </div>
      </Popover>
    </div>
  );
}
