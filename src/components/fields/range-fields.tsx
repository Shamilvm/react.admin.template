import { t } from "@/i18n";
import { cn } from "@/lib/utils";

// Native range inputs stacked over a custom track. The input is as tall as the thumb so
// WebKit and Firefox both centre the thumb without per-engine margin hacks.
const thumb =
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background [&::-moz-range-track]:bg-transparent focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-ring/30 focus-visible:[&::-moz-range-thumb]:ring-4 focus-visible:[&::-moz-range-thumb]:ring-ring/30";
const rangeInput = cn(
  "pointer-events-none absolute inset-0 h-4 w-full cursor-pointer appearance-none bg-transparent outline-none disabled:opacity-50",
  thumb,
);

interface BaseSliderProps {
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  format?: (value: number) => string;
  id?: string;
  className?: string;
  "aria-label"?: string;
}

function Track({ from, to }: { from: number; to: number }) {
  return (
    <>
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-secondary" />
      {/* Inset by half a thumb so the fill lines up with the thumb centre at both ends. */}
      <div className="absolute inset-x-2 top-1/2 h-1.5 -translate-y-1/2">
        {/* Native range inputs mirror in RTL, so the fill uses logical insets to follow the thumbs. */}
        <div
          className="absolute inset-y-0 rounded-full bg-primary"
          style={{ insetInlineStart: `${from}%`, insetInlineEnd: `${100 - to}%` }}
        />
      </div>
    </>
  );
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  format = String,
  id,
  className,
  ...aria
}: BaseSliderProps & { value: number; onChange: (value: number) => void }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative h-4">
        <Track from={0} to={pct} />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className={cn(rangeInput, "pointer-events-auto")}
          {...aria}
        />
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
        <span>{format(min)}</span>
        <span className="rounded bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">{format(value)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

export function RangeSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  format = String,
  id,
  className,
  ...aria
}: BaseSliderProps & { value: [number, number]; onChange: (value: [number, number]) => void }) {
  const [lo, hi] = value;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const label = aria["aria-label"] ?? t("fields.components.slider.range");
  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative h-4">
        <Track from={pct(lo)} to={pct(hi)} />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          disabled={disabled}
          aria-label={t("fields.components.slider.minimum", { label })}
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])}
          // Keep the low thumb grabbable when both thumbs sit at the max end.
          className={cn(rangeInput, lo > max - (max - min) / 10 && "z-10")}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          disabled={disabled}
          aria-label={t("fields.components.slider.maximum", { label })}
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])}
          className={rangeInput}
        />
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
        <span>{format(min)}</span>
        <span className="rounded bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
          {format(lo)} – {format(hi)}
        </span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}
