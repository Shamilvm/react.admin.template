import * as React from "react";
import { Check, Star } from "lucide-react";
import { t, type TKey } from "@/i18n";
import { cn } from "@/lib/utils";

export interface ChoiceOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface SingleChoiceProps {
  value: string;
  onChange: (value: string) => void;
  options: ChoiceOption[];
  name?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

// ─── Radio group ─────────────────────────────────────────────────────

export function RadioGroup({
  value,
  onChange,
  options,
  name,
  disabled,
  orientation = "vertical",
  className,
  ...aria
}: SingleChoiceProps & { orientation?: "vertical" | "horizontal" }) {
  const generated = React.useId();
  const group = name ?? generated;
  return (
    <div
      role="radiogroup"
      {...aria}
      className={cn(orientation === "horizontal" ? "flex flex-wrap gap-x-5 gap-y-2" : "space-y-2.5", className)}
    >
      {options.map((opt) => {
        const id = `${group}-${opt.value}`;
        return (
          <div key={opt.value} className="flex items-start gap-2.5">
            <input
              id={id}
              type="radio"
              name={group}
              value={opt.value}
              checked={value === opt.value}
              disabled={disabled || opt.disabled}
              onChange={() => onChange(opt.value)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
            />
            <label htmlFor={id} className={cn("cursor-pointer", (disabled || opt.disabled) && "cursor-not-allowed opacity-50")}>
              <span className="block text-sm font-medium leading-none">{opt.label}</span>
              {opt.description && <span className="mt-1 block text-xs text-muted-foreground">{opt.description}</span>}
            </label>
          </div>
        );
      })}
    </div>
  );
}

// ─── Radio cards ─────────────────────────────────────────────────────

export function RadioCards({ value, onChange, options, name, disabled, className, ...aria }: SingleChoiceProps) {
  const generated = React.useId();
  const group = name ?? generated;
  return (
    <div role="radiogroup" {...aria} className={cn("grid gap-2.5 sm:grid-cols-3", className)}>
      {options.map((opt) => {
        const checked = value === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              "relative flex cursor-pointer flex-col gap-1 rounded-lg border p-3.5 transition-colors hover:bg-muted/50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              checked && "border-primary bg-primary/5 hover:bg-primary/5",
              (disabled || opt.disabled) && "cursor-not-allowed opacity-50",
            )}
          >
            <input
              type="radio"
              name={group}
              value={opt.value}
              checked={checked}
              disabled={disabled || opt.disabled}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            <span
              className={cn(
                "absolute end-3 top-3 flex size-4 items-center justify-center rounded-full border",
                checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
              )}
            >
              {checked && <Check className="size-2.5" strokeWidth={4} />}
            </span>
            {opt.icon && <span className={cn("mb-1 text-muted-foreground [&_svg]:size-5", checked && "text-primary")}>{opt.icon}</span>}
            <span className="pe-6 text-sm font-semibold">{opt.label}</span>
            {opt.description && <span className="text-xs text-muted-foreground">{opt.description}</span>}
          </label>
        );
      })}
    </div>
  );
}

// ─── Checkbox group ──────────────────────────────────────────────────

export function CheckboxGroup({
  value,
  onChange,
  options,
  columns = 1,
  disabled,
  className,
  ...aria
}: {
  value: string[];
  onChange: (value: string[]) => void;
  options: ChoiceOption[];
  columns?: 1 | 2 | 3;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const group = React.useId();
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div
      role="group"
      {...aria}
      className={cn("grid gap-2.5", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3", className)}
    >
      {options.map((opt) => {
        const id = `${group}-${opt.value}`;
        return (
          <div key={opt.value} className="flex items-start gap-2.5">
            <input
              id={id}
              type="checkbox"
              checked={value.includes(opt.value)}
              disabled={disabled || opt.disabled}
              onChange={() => toggle(opt.value)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-primary disabled:cursor-not-allowed disabled:opacity-50"
            />
            <label htmlFor={id} className={cn("cursor-pointer", (disabled || opt.disabled) && "cursor-not-allowed opacity-50")}>
              <span className="block text-sm font-medium leading-none">{opt.label}</span>
              {opt.description && <span className="mt-1 block text-xs text-muted-foreground">{opt.description}</span>}
            </label>
          </div>
        );
      })}
    </div>
  );
}

// ─── Segmented control ───────────────────────────────────────────────

export function SegmentedControl({ value, onChange, options, disabled, className, ...aria }: SingleChoiceProps) {
  return (
    <div
      role="radiogroup"
      {...aria}
      className={cn("inline-flex w-full rounded-lg bg-muted p-1 sm:w-auto", disabled && "opacity-50", className)}
    >
      {options.map((opt) => {
        const checked = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={disabled || opt.disabled}
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none sm:flex-none [&_svg]:size-3.5",
              checked && "bg-card text-foreground shadow-sm",
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Star rating ─────────────────────────────────────────────────────

const RATING_LABELS: TKey[] = [
  "fields.components.rating.levels.poor",
  "fields.components.rating.levels.fair",
  "fields.components.rating.levels.good",
  "fields.components.rating.levels.veryGood",
  "fields.components.rating.levels.excellent",
];

export function Rating({
  value,
  onChange,
  max = 5,
  disabled,
  id,
}: {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
  id?: string;
}) {
  const [hover, setHover] = React.useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div
        id={id}
        role="radiogroup"
        aria-label={t("fields.components.rating.label")}
        className="flex"
        onMouseLeave={() => setHover(0)}
      >
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={t("fields.components.rating.stars", { count: n })}
            disabled={disabled}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(value === n ? 0 : n)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            <Star className={cn("size-6 transition-colors", n <= shown ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
          </button>
        ))}
      </div>
      <span className="text-xs font-medium text-muted-foreground">
        {shown
          ? max === 5
            ? t(RATING_LABELS[shown - 1])
            : t("fields.components.rating.outOf", { value: shown, max })
          : t("fields.components.rating.notRated")}
      </span>
    </div>
  );
}
