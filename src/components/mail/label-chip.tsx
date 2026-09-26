import { X } from "lucide-react";
import { useT } from "@/i18n";
import type { MailLabel } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { ink, labelName, tint } from "./mail-utils";

export function LabelDot({ color, className }: { color: string; className?: string }) {
  return <span aria-hidden className={cn("inline-block size-2.5 shrink-0 rounded-full", className)} style={{ backgroundColor: color }} />;
}

export function LabelChip({
  label,
  onRemove,
  className,
}: {
  label: MailLabel;
  onRemove?: () => void;
  className?: string;
}) {
  const t = useT();
  const name = labelName(label, t);
  return (
    <span
      className={cn(
        "inline-flex max-w-[9rem] shrink-0 items-center gap-1 rounded px-1.5 py-px text-[11px] font-medium leading-4",
        className,
      )}
      style={{ color: ink(label.color), backgroundColor: tint(label.color) }}
    >
      <span className="truncate">{name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="-me-0.5 rounded-sm opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
          aria-label={t("mail.composer.removeRecipient", { name })}
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
