import * as React from "react";
import { CalendarClock, Clock } from "lucide-react";
import { PopoverItem, PopoverLabel, PopoverSeparator } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n";
import { formatPresetTime, schedulePresets, snoozePresets, toLocalInputValue } from "./mail-utils";

interface TimePresetMenuProps {
  title: string;
  presets: { id: string; label: string; date: Date }[];
  pickLabel: string;
  confirmLabel: string;
  icon: React.ReactNode;
  onSelect: (date: Date) => void;
}

function TimePresetMenu({ title, presets, pickLabel, confirmLabel, icon, onSelect }: TimePresetMenuProps) {
  const [picking, setPicking] = React.useState(false);
  const [value, setValue] = React.useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return toLocalInputValue(d);
  });
  const min = React.useMemo(() => toLocalInputValue(new Date()), []);

  return (
    <div className="w-72" role="menu">
      <PopoverLabel>{title}</PopoverLabel>
      {presets.map((p) => (
        <PopoverItem
          key={p.id}
          icon={icon}
          onClick={() => onSelect(p.date)}
          trailing={<span className="numeric whitespace-nowrap text-xs">{formatPresetTime(p.date)}</span>}
        >
          {p.label}
        </PopoverItem>
      ))}
      <PopoverSeparator />
      {picking ? (
        <form
          className="space-y-2 p-2"
          onSubmit={(e) => {
            e.preventDefault();
            const date = new Date(value);
            if (!Number.isNaN(date.getTime())) onSelect(date);
          }}
        >
          <Input
            type="datetime-local"
            value={value}
            min={min}
            onChange={(e) => setValue(e.target.value)}
            aria-label={pickLabel}
            className="h-9"
            autoFocus
          />
          <Button type="submit" size="sm" className="w-full">
            {confirmLabel}
          </Button>
        </form>
      ) : (
        <PopoverItem icon={<CalendarClock />} onClick={() => setPicking(true)}>
          {pickLabel}
        </PopoverItem>
      )}
    </div>
  );
}

export function SnoozeMenu({ onSelect }: { onSelect: (date: Date) => void }) {
  const t = useT();
  const presets = snoozePresets().map((p) => ({ ...p, label: t(`mail.snooze.${p.id}`) }));
  return (
    <TimePresetMenu
      title={t("mail.snooze.title")}
      presets={presets}
      pickLabel={t("mail.snooze.pick")}
      confirmLabel={t("mail.snooze.confirm")}
      icon={<Clock />}
      onSelect={onSelect}
    />
  );
}

export function ScheduleMenu({ onSelect }: { onSelect: (date: Date) => void }) {
  const t = useT();
  const presets = schedulePresets().map((p) => ({ ...p, label: t(`mail.schedule.${p.id}`) }));
  return (
    <TimePresetMenu
      title={t("mail.schedule.title")}
      presets={presets}
      pickLabel={t("mail.schedule.pick")}
      confirmLabel={t("mail.schedule.confirm")}
      icon={<CalendarClock />}
      onSelect={onSelect}
    />
  );
}
