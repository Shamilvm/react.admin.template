import * as React from "react";
import { FileText, ImagePlus, Trash2, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { cn, formatNumber } from "@/lib/utils";

const formatUnit = (value: number, unit: "byte" | "kilobyte" | "megabyte") =>
  formatNumber(value, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: 1 });

export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return formatUnit(bytes, "byte");
  if (bytes < 1024 ** 2) return formatUnit(bytes / 1024, "kilobyte");
  return formatUnit(bytes / 1024 ** 2, "megabyte");
};

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return file.name.toLowerCase().endsWith(r);
    if (r.endsWith("/*")) return file.type.startsWith(r.slice(0, -1));
    return file.type === r;
  });
}

// ─── Drag & drop file list ───────────────────────────────────────────

export interface FileDropzoneProps {
  id?: string;
  value: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  maxFiles?: number;
  /** Bytes. */
  maxSize?: number;
  hint?: string;
  invalid?: boolean;
  disabled?: boolean;
}

export function FileDropzone({
  id,
  value,
  onChange,
  accept,
  maxFiles = 5,
  maxSize = 5 * 1024 ** 2,
  hint,
  invalid,
  disabled,
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [rejected, setRejected] = React.useState<string[]>([]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const errors: string[] = [];
    const accepted: File[] = [];
    for (const file of Array.from(list)) {
      if (!matchesAccept(file, accept)) errors.push(t("fields.components.upload.typeNotAllowed", { name: file.name }));
      else if (file.size > maxSize)
        errors.push(t("fields.components.upload.tooLarge", { name: file.name, size: formatBytes(maxSize) }));
      else if (value.some((f) => f.name === file.name && f.size === file.size)) continue;
      else accepted.push(file);
    }
    const room = maxFiles - value.length;
    if (accepted.length > room) errors.push(t("fields.components.upload.tooMany", { count: maxFiles }));
    setRejected(errors);
    if (room > 0 && accepted.length) onChange([...value, ...accepted.slice(0, room)]);
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-7 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          dragging && "border-primary bg-primary/5",
          invalid && "border-destructive",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UploadCloud className="size-5" />
        </span>
        <p className="text-sm">
          <span className="font-semibold text-primary">{t("fields.components.upload.clickToUpload")}</span>{" "}
          {t("fields.components.upload.orDragDrop")}
        </p>
        <p className="text-xs text-muted-foreground">
          {hint ?? t("fields.components.upload.limits", { count: maxFiles, size: formatBytes(maxSize) })}
        </p>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple={maxFiles > 1}
          accept={accept}
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {rejected.length > 0 && (
        <ul className="space-y-0.5 text-xs text-destructive">
          {rejected.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}

      {value.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {value.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center gap-3 px-3 py-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
                <FileText className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                aria-label={t("fields.components.upload.removeFile", { name: file.name })}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Single image with preview ───────────────────────────────────────

export interface ImageUploadProps {
  id?: string;
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  /** Bytes. */
  maxSize?: number;
  shape?: "circle" | "square";
  disabled?: boolean;
}

export function ImageUpload({ id, value, onChange, maxSize = 2 * 1024 ** 2, shape = "square", disabled }: ImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [error, setError] = React.useState<string | null>(null);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError(t("fields.components.upload.notImage"));
    if (file.size > maxSize) return setError(t("fields.components.upload.imageTooLarge", { size: formatBytes(maxSize) }));
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group relative flex size-20 shrink-0 items-center justify-center overflow-hidden border-2 border-dashed bg-muted/40 text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
          shape === "circle" ? "rounded-full" : "rounded-lg",
          value && "border-solid",
        )}
        aria-label={t(value ? "fields.components.upload.changeImage" : "fields.components.upload.uploadImage")}
      >
        {value ? <img src={value} alt="" className="size-full object-cover" /> : <ImagePlus className="size-6" />}
      </button>
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
            {t(value ? "common.actions.change" : "common.actions.upload")}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => onChange(null)}>
              <Trash2 className="size-3.5" />
              {t("common.actions.remove")}
            </Button>
          )}
        </div>
        <p className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
          {error ?? t("fields.components.upload.imageHint", { size: formatBytes(maxSize) })}
        </p>
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
