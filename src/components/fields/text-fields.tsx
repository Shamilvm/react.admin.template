import * as React from "react";
import { Check, Copy, Eye, EyeOff, Minus, Plus } from "lucide-react";
import { t, type TKey } from "@/i18n";
import { cn } from "@/lib/utils";

/** Bordered shell shared by composite inputs so they look like a single control. */
export const fieldShellClasses =
  "flex h-9 w-full items-stretch overflow-hidden rounded-md border border-input bg-transparent shadow-sm transition-colors focus-within:ring-2 focus-within:ring-ring";
const shellInvalid = "border-destructive focus-within:ring-destructive";
const bareInput =
  "min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm";
const addon = "flex shrink-0 items-center bg-muted px-3 text-sm text-muted-foreground";
const numberNoSpin =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";
// Browsers change a focused number input's value on wheel instead of scrolling the page.
const blurOnWheel = (e: React.WheelEvent<HTMLInputElement>) => e.currentTarget.blur();

// ─── Affix input ─────────────────────────────────────────────────────

export interface AffixInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  invalid?: boolean;
}

export const AffixInput = React.forwardRef<HTMLInputElement, AffixInputProps>(
  ({ prefix, suffix, invalid, className, disabled, onWheel, dir, ...props }, ref) => (
    <div dir={dir} className={cn(fieldShellClasses, invalid && shellInvalid, disabled && "opacity-50", className)}>
      {prefix && <span className={cn(addon, "border-e")}>{prefix}</span>}
      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(bareInput, props.type === "number" && numberNoSpin)}
        onWheel={onWheel ?? (props.type === "number" ? blurOnWheel : undefined)}
        {...props}
      />
      {suffix && <span className={cn(addon, "border-s")}>{suffix}</span>}
    </div>
  ),
);
AffixInput.displayName = "AffixInput";

// ─── Number stepper ──────────────────────────────────────────────────

export interface NumberInputProps {
  id?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
  className?: string;
}

export function NumberInput({
  id,
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled,
  invalid,
  placeholder,
  className,
}: NumberInputProps) {
  const decimals = (String(step).split(".")[1] ?? "").length;
  const clamp = (v: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v));
  const bump = (dir: 1 | -1) => onChange(clamp(Number(((value ?? min ?? 0) + dir * step).toFixed(decimals))));
  const btn =
    "flex w-9 shrink-0 items-center justify-center bg-muted text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5";

  return (
    <div className={cn(fieldShellClasses, invalid && shellInvalid, disabled && "opacity-50", className)}>
      <button
        type="button"
        tabIndex={-1}
        className={cn(btn, "border-e")}
        onClick={() => bump(-1)}
        disabled={disabled || (min !== undefined && value !== undefined && value <= min)}
        aria-label={t("fields.components.number.decrease")}
      >
        <Minus />
      </button>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value ?? ""}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(Number.isNaN(e.target.valueAsNumber) ? undefined : e.target.valueAsNumber)}
        onBlur={() => value !== undefined && value !== clamp(value) && onChange(clamp(value))}
        onWheel={blurOnWheel}
        className={cn(bareInput, numberNoSpin, "text-center tabular-nums")}
      />
      <button
        type="button"
        tabIndex={-1}
        className={cn(btn, "border-s")}
        onClick={() => bump(1)}
        disabled={disabled || (max !== undefined && value !== undefined && value >= max)}
        aria-label={t("fields.components.number.increase")}
      >
        <Plus />
      </button>
    </div>
  );
}

// ─── Copyable / secret value ─────────────────────────────────────────

export function CopyInput({ value, secret, id, className }: { value: string; secret?: boolean; id?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  const [revealed, setRevealed] = React.useState(!secret);

  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard access can be denied (insecure context / permissions); nothing to recover.
    }
  };

  const btn =
    "flex w-9 shrink-0 items-center justify-center border-s text-muted-foreground transition-colors hover:bg-accent hover:text-foreground [&_svg]:size-3.5";

  return (
    <div className={cn(fieldShellClasses, "bg-muted/40", className)}>
      <input
        id={id}
        readOnly
        dir="ltr"
        value={revealed ? value : "•".repeat(Math.min(value.length, 32))}
        className={cn(bareInput, "font-mono text-xs sm:text-xs")}
        onFocus={(e) => revealed && e.target.select()}
      />
      {secret && (
        <button
          type="button"
          className={btn}
          onClick={() => setRevealed((r) => !r)}
          aria-label={t(revealed ? "fields.components.copy.hide" : "fields.components.copy.show")}
        >
          {revealed ? <EyeOff /> : <Eye />}
        </button>
      )}
      <button type="button" className={btn} onClick={copy} aria-label={t("fields.components.copy.copy")}>
        {copied ? <Check className="text-success" /> : <Copy />}
      </button>
    </div>
  );
}

// ─── Password strength meter ─────────────────────────────────────────

const STRENGTH: { label: TKey; tone: string }[] = [
  { label: "fields.components.password.levels.tooWeak", tone: "bg-destructive" },
  { label: "fields.components.password.levels.weak", tone: "bg-destructive" },
  { label: "fields.components.password.levels.fair", tone: "bg-warning" },
  { label: "fields.components.password.levels.good", tone: "bg-info" },
  { label: "fields.components.password.levels.strong", tone: "bg-success" },
];

export function passwordScore(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(4, score);
}

export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password);
  const { label, tone } = STRENGTH[score];
  return (
    <div className="space-y-1" aria-live="polite">
      <div className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn("h-1 rounded-full transition-colors", password && i <= Math.max(1, score) ? tone : "bg-muted")} />
        ))}
      </div>
      {password && (
        <p className="text-[11px] text-muted-foreground">
          {t("fields.components.password.strength")} <span className="font-medium text-foreground">{t(label)}</span>
        </p>
      )}
    </div>
  );
}

// ─── One-time code ───────────────────────────────────────────────────

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
}

export function OtpInput({ value, onChange, length = 6, disabled, invalid, id }: OtpInputProps) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length }, (_, i) => value[i] ?? "");
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const setAt = (i: number, char: string) => {
    const next = chars.slice();
    next[i] = char;
    onChange(next.join("").slice(0, length));
  };

  return (
    <div dir="ltr" className="flex gap-1.5 sm:gap-2" role="group" aria-label={t("fields.components.otp.group")}>
      {chars.map((char, i) => (
        <input
          key={i}
          id={i === 0 ? id : undefined}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={char}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={t("fields.components.otp.digit", { index: i + 1 })}
          aria-invalid={invalid || undefined}
          className={cn(
            "size-10 rounded-md border border-input bg-transparent text-center font-mono text-lg font-semibold shadow-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring disabled:opacity-50 sm:size-11",
            invalid && "border-destructive",
          )}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const digit = e.target.value.replace(/\D/g, "").slice(-1);
            if (!digit) return;
            setAt(i, digit);
            focus(i + 1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              if (char) setAt(i, "");
              else if (i > 0) {
                setAt(i - 1, "");
                focus(i - 1);
              }
            } else if (e.key === "ArrowLeft") focus(i - 1);
            else if (e.key === "ArrowRight") focus(i + 1);
          }}
          onPaste={(e) => {
            e.preventDefault();
            const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
            if (!digits) return;
            onChange(digits);
            focus(digits.length);
          }}
        />
      ))}
    </div>
  );
}

// ─── Phone ───────────────────────────────────────────────────────────

export const COUNTRIES = [
  { code: "US", dial: "+1", flag: "🇺🇸" },
  { code: "GB", dial: "+44", flag: "🇬🇧" },
  { code: "AE", dial: "+971", flag: "🇦🇪" },
  { code: "IN", dial: "+91", flag: "🇮🇳" },
  { code: "DE", dial: "+49", flag: "🇩🇪" },
  { code: "FR", dial: "+33", flag: "🇫🇷" },
  { code: "JP", dial: "+81", flag: "🇯🇵" },
  { code: "AU", dial: "+61", flag: "🇦🇺" },
] as const;

export interface PhoneValue {
  country: string;
  number: string;
}

export function PhoneInput({
  id,
  value,
  onChange,
  invalid,
  disabled,
}: {
  id?: string;
  value: PhoneValue;
  onChange: (value: PhoneValue) => void;
  invalid?: boolean;
  disabled?: boolean;
}) {
  return (
    <div dir="ltr" className={cn(fieldShellClasses, invalid && shellInvalid, disabled && "opacity-50")}>
      <select
        aria-label={t("fields.components.phone.countryCode")}
        value={value.country}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, country: e.target.value })}
        className="shrink-0 cursor-pointer appearance-none border-e bg-muted ps-2.5 pe-2 text-sm outline-none"
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.flag} {c.dial}
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="555 123 4567"
        value={value.number}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange({ ...value, number: e.target.value.replace(/[^\d\s-]/g, "") })}
        className={bareInput}
      />
    </div>
  );
}

// ─── Colour ──────────────────────────────────────────────────────────

const HEX = /^#[0-9a-f]{6}$/i;
const SWATCHES = ["#059669", "#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#ca8a04", "#0f172a"];

export function ColorPicker({
  id,
  value,
  onChange,
  invalid,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className={cn(fieldShellClasses, invalid && shellInvalid)}>
        <label className="relative flex w-10 shrink-0 cursor-pointer items-center justify-center border-e bg-muted">
          <span className="size-5 rounded border shadow-sm" style={{ background: HEX.test(value) ? value : "transparent" }} />
          <input
            type="color"
            value={HEX.test(value) ? value : "#000000"}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={t("fields.components.color.pick")}
          />
        </label>
        <input
          id={id}
          value={value}
          maxLength={7}
          dir="ltr"
          spellCheck={false}
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            const v = e.target.value.trim();
            onChange(v.startsWith("#") || v === "" ? v : `#${v}`);
          }}
          className={cn(bareInput, "font-mono uppercase")}
        />
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("fields.components.color.presets")}>
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={value.toLowerCase() === c}
            aria-label={c}
            onClick={() => onChange(c)}
            className={cn(
              "size-6 rounded-full border-2 border-background shadow-sm ring-offset-background transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              value.toLowerCase() === c && "ring-2 ring-foreground/60",
            )}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}
