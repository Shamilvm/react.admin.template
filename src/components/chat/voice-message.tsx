import * as React from "react";
import { Pause, Play } from "lucide-react";
import { useT } from "@/i18n";
import type { VoiceNote } from "@/lib/mock/chat";
import { cn, formatNumber } from "@/lib/utils";
import { formatDuration } from "./format";

const SPEEDS = [1, 1.5, 2];

export function VoiceMessage({ voice, mine }: { voice: VoiceNote; mine: boolean }) {
  const t = useT();
  const [playing, setPlaying] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const [speed, setSpeed] = React.useState(1);
  const progress = elapsed / voice.duration;

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setElapsed((e) => Math.min(voice.duration, e + 0.1 * speed)), 100);
    return () => window.clearInterval(id);
  }, [playing, speed, voice.duration]);

  React.useEffect(() => {
    if (elapsed >= voice.duration) {
      setPlaying(false);
      setElapsed(0);
    }
  }, [elapsed, voice.duration]);

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const ratio = rtl ? (rect.right - e.clientX) / rect.width : (e.clientX - rect.left) / rect.width;
    setElapsed(Math.max(0, Math.min(0.99, ratio)) * voice.duration);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!step) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const signed = rtl && (e.key === "ArrowLeft" || e.key === "ArrowRight") ? -step : step;
    setElapsed((v) => Math.max(0, Math.min(voice.duration - 0.1, v + signed)));
  };

  return (
    <div className="flex w-60 max-w-full items-center gap-2.5 py-1 sm:w-64">
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? t("chat.message.pauseVoice") : t("chat.message.playVoice")}
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform active:scale-95",
          mine ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
        )}
      >
        {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
      </button>
      <div className="min-w-0 flex-1">
        <div
          role="slider"
          tabIndex={0}
          aria-label={t("chat.message.voiceProgress")}
          aria-valuemin={0}
          aria-valuemax={voice.duration}
          aria-valuenow={Math.round(elapsed)}
          aria-valuetext={formatDuration(elapsed)}
          onClick={seek}
          onKeyDown={onKeyDown}
          className="flex h-8 cursor-pointer items-center gap-[2px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {voice.waveform.map((h, i) => (
            <span
              key={i}
              className={cn(
                "w-[3px] shrink-0 rounded-full transition-opacity",
                mine ? "bg-primary-foreground" : "bg-primary",
                i / voice.waveform.length < progress ? "opacity-100" : "opacity-35",
              )}
              style={{ height: `${Math.max(12, h * 100)}%` }}
            />
          ))}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[11px] opacity-80">
          <span className="numeric">{formatDuration(playing || elapsed > 0 ? elapsed : voice.duration)}</span>
          <button
            type="button"
            onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])}
            aria-label={t("chat.message.playbackSpeed")}
            className={cn("numeric rounded-full px-1.5 text-[10px] font-semibold leading-4", mine ? "bg-white/20" : "bg-muted")}
          >
            {formatNumber(speed)}×
          </button>
        </div>
      </div>
    </div>
  );
}
