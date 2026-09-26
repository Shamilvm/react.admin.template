import { Check, Minus, Plus } from "lucide-react";
import { PopoverItem, PopoverLabel, PopoverSeparator } from "@/components/ui/popover";
import { useT } from "@/i18n";
import type { MailThread } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { LabelDot } from "./label-chip";
import { labelName } from "./mail-utils";
import { useMailStore } from "./mail-store";

export function LabelMenu({
  threads,
  onToggle,
  onCreate,
}: {
  threads: MailThread[];
  onToggle: (labelId: string, add: boolean) => void;
  onCreate?: () => void;
}) {
  const t = useT();
  const labels = useMailStore((s) => s.labels);

  return (
    <div className="w-56" role="menu">
      <PopoverLabel>{t("mail.labels.manage")}</PopoverLabel>
      {labels.map((label) => {
        const count = threads.filter((th) => th.labels.includes(label.id)).length;
        const state = count === 0 ? "off" : count === threads.length ? "on" : "mixed";
        return (
          <PopoverItem
            key={label.id}
            role="menuitemcheckbox"
            aria-checked={state === "mixed" ? "mixed" : state === "on"}
            onClick={() => onToggle(label.id, state !== "on")}
            icon={
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded border",
                  state === "off" ? "border-input" : "border-primary bg-primary text-primary-foreground",
                )}
              >
                {state === "on" && <Check className="!size-3" />}
                {state === "mixed" && <Minus className="!size-3" />}
              </span>
            }
            trailing={<LabelDot color={label.color} />}
          >
            {labelName(label, t)}
          </PopoverItem>
        );
      })}
      {onCreate && (
        <>
          <PopoverSeparator />
          <PopoverItem icon={<Plus />} onClick={onCreate}>
            {t("mail.labels.create")}
          </PopoverItem>
        </>
      )}
    </div>
  );
}
