import * as React from "react";
import { Check } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/i18n";
import { LABEL_COLORS, type MailLabel } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { LabelChip } from "./label-chip";
import { createId, labelName } from "./mail-utils";
import { useMailStore } from "./mail-store";

export function CreateLabelModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (label: MailLabel) => void;
}) {
  const t = useT();
  const labels = useMailStore((s) => s.labels);
  const addLabel = useMailStore((s) => s.addLabel);
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const [name, setName] = React.useState("");
  const [color, setColor] = React.useState(LABEL_COLORS[0]);
  const nameId = React.useId();

  React.useEffect(() => {
    if (open) {
      setName("");
      setColor(LABEL_COLORS[labels.length % LABEL_COLORS.length]);
    }
  }, [open, labels.length]);

  const trimmed = name.trim();
  const exists = labels.some((l) => labelName(l, t).toLowerCase() === trimmed.toLowerCase());

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed || exists) return;
    const label: MailLabel = { id: createId("label"), name: trimmed, color };
    addLabel(label);
    showSnackbar({ message: t("mail.labels.created", { name: trimmed }) });
    onCreated?.(label);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={t("mail.labels.createTitle")}
      description={t("mail.labels.createDescription")}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor={nameId}>{t("mail.labels.name")}</Label>
          <Input
            id={nameId}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("mail.labels.namePlaceholder")}
            maxLength={32}
            invalid={exists}
            autoFocus
          />
          {exists && <p className="text-xs text-destructive">{t("mail.labels.exists")}</p>}
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t("mail.labels.color")}</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {LABEL_COLORS.map((c, i) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={t("mail.labels.colorOption", { index: i + 1 })}
                onClick={() => setColor(c)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-card transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  color === c && "ring-2 ring-foreground/60",
                )}
                style={{ backgroundColor: c }}
              >
                {color === c && <Check className="size-4" />}
              </button>
            ))}
          </div>
        </fieldset>
        {trimmed && (
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
            <LabelChip label={{ id: "preview", name: trimmed, color }} />
          </div>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" disabled={!trimmed || exists}>
            {t("common.actions.create")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
