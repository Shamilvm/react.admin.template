import * as React from "react";
import { Check, Copy, Laptop, MapPin, ShieldAlert, Video } from "lucide-react";
import { AvatarStack } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import type { CalendarInvite, MailContact, Promo, RsvpResponse, SecurityAlert } from "@/lib/mock/mail";
import { cn, formatDate } from "@/lib/utils";
import { formatFullDate, gradientFor } from "./mail-utils";
import { useMailStore } from "./mail-store";

const RSVP: RsvpResponse[] = ["yes", "maybe", "no"];

export function CalendarInviteCard({ invite, onRsvp }: { invite: CalendarInvite; onRsvp: (r: RsvpResponse) => void }) {
  const t = useT();
  const start = new Date(invite.start);
  const end = new Date(invite.end);
  const timeRange = `${formatDate(start, { hour: "numeric", minute: "2-digit" })} – ${formatDate(end, { hour: "numeric", minute: "2-digit" })}`;

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex gap-4 p-4">
        <div className="flex w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg border bg-card text-center">
          <span className="w-full bg-primary py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
            {formatDate(start, { month: "short" })}
          </span>
          <span className="numeric py-1 text-2xl font-bold leading-none">{formatDate(start, { day: "numeric" })}</span>
          <span className="pb-1 text-[10px] text-muted-foreground">{formatDate(start, { weekday: "short" })}</span>
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">{t("mail.invite.title")}</p>
          <h3 className="text-base font-semibold leading-tight">{invite.title}</h3>
          <dl className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-xs">
            <dt className="text-muted-foreground">{t("mail.invite.when")}</dt>
            <dd className="numeric">
              {formatDate(start, { weekday: "long", month: "long", day: "numeric" })} · {timeRange}
            </dd>
            <dt className="text-muted-foreground">{t("mail.invite.where")}</dt>
            <dd className="flex items-center gap-1">
              <MapPin className="size-3 shrink-0 text-muted-foreground" />
              <span className="truncate">{invite.location}</span>
            </dd>
            <dt className="text-muted-foreground">{t("mail.invite.organizer")}</dt>
            <dd className="truncate">{invite.organizer.name}</dd>
          </dl>
          <div className="flex items-center gap-2 pt-1">
            <AvatarStack avatars={invite.attendees.map((a) => ({ name: a.name }))} size="xs" max={4} />
            <span className="numeric text-xs text-muted-foreground">
              {t("mail.invite.guests", { count: invite.attendees.length })}
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t bg-muted/40 px-4 py-3">
        <span className="text-xs font-medium">
          {invite.response ? t(`mail.invite.responded.${invite.response}`) : t("mail.invite.going")}
        </span>
        <div className="inline-flex rounded-lg border bg-card p-0.5" role="group" aria-label={t("mail.invite.going")}>
          {RSVP.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={invite.response === r}
              onClick={() => onRsvp(r)}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-md px-3 text-xs font-medium transition-colors",
                invite.response === r
                  ? r === "no"
                    ? "bg-destructive text-destructive-foreground"
                    : "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {invite.response === r && <Check className="size-3" />}
              {t(`mail.invite.${r}`)}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" className="ms-auto gap-1.5">
          <Video className="size-3.5" />
          {t("mail.invite.joinMeeting")}
        </Button>
      </div>
    </div>
  );
}

export function SecurityAlertCard({ alert, date, body }: { alert: SecurityAlert; date: string; body: string }) {
  const t = useT();
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const rows: [string, React.ReactNode][] = [
    [t("mail.security.device"), alert.device],
    [t("mail.security.browser"), alert.browser],
    [t("mail.security.location"), alert.location],
    [t("mail.security.ip"), <span className="numeric font-mono text-xs">{alert.ip}</span>],
    [t("mail.security.time"), <span className="numeric">{formatFullDate(date)}</span>],
  ];

  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-xl border bg-card text-center shadow-sm">
      <div className="h-1.5 bg-warning" />
      <div className="space-y-3 p-6">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-warning/10 text-warning">
          <ShieldAlert className="size-6" />
        </div>
        <h3 className="text-lg font-semibold">{t("mail.security.title")}</h3>
        <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs">
          <Laptop className="size-3.5 text-muted-foreground" />
          <span className="font-medium">{alert.device}</span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
      </div>
      <dl className="divide-y border-y text-start text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-6 py-2.5">
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="text-end font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2 p-6 sm:flex-row sm:justify-center">
        <Button variant="outline" onClick={() => showSnackbar({ message: t("mail.security.confirmed") })}>
          {t("mail.security.wasMe")}
        </Button>
        <Button
          onClick={() =>
            showSnackbar({ message: t("mail.feedback.notAvailable", { feature: t("mail.security.checkActivity") }) })
          }
        >
          {t("mail.security.checkActivity")}
        </Button>
      </div>
    </div>
  );
}

export function PromoEmail({ promo, from }: { promo: Promo; from: MailContact }) {
  const t = useT();
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const [copied, setCopied] = React.useState(false);

  const copy = () => {
    void navigator.clipboard?.writeText(promo.code).catch(() => undefined);
    setCopied(true);
    showSnackbar({ message: t("mail.promo.copied") });
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <span className="text-sm font-bold tracking-tight">{from.name}</span>
        <button type="button" className="text-[11px] text-muted-foreground hover:text-foreground hover:underline">
          {t("mail.promo.viewInBrowser")}
        </button>
      </div>
      <div
        className="relative overflow-hidden px-6 py-10 text-center text-white"
        style={{ background: "linear-gradient(135deg, var(--chart-2), var(--chart-5) 55%, var(--chart-7))" }}
      >
        <div className="absolute -end-10 -top-10 size-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 -start-8 size-32 rounded-full bg-white/10" />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">{promo.eyebrow}</p>
        <h3 className="relative mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{promo.headline}</h3>
        <p className="relative mx-auto mt-3 max-w-sm text-sm text-white/85">{promo.subhead}</p>
        <button
          type="button"
          className="relative mt-6 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-neutral-900 shadow-lg transition-transform hover:scale-[1.02]"
        >
          {promo.cta}
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 border-b px-5 py-4">
        <span className="text-xs text-muted-foreground">{t("mail.promo.useCode")}</span>
        <span className="rounded-md border-2 border-dashed border-primary/40 bg-primary/5 px-3 py-1 font-mono text-sm font-bold tracking-widest text-primary">
          {promo.code}
        </span>
        <Button variant="ghost" size="sm" onClick={copy} className="gap-1.5">
          {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
          {t("mail.promo.copyCode")}
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-3 p-5">
        {promo.products.map((p) => (
          <div key={p.name} className="text-center">
            <div
              className="aspect-square rounded-lg"
              style={{ background: gradientFor(p.name + p.tone) }}
            />
            <p className="mt-2 truncate text-xs font-medium">{p.name}</p>
            <p className="numeric text-xs text-muted-foreground">{p.price}</p>
          </div>
        ))}
      </div>
      <div className="border-t bg-muted/40 px-5 py-3 text-center text-[11px] text-muted-foreground">
        <button
          type="button"
          onClick={() => showSnackbar({ message: t("mail.promo.unsubscribed", { name: from.name }) })}
          className="font-medium underline-offset-2 hover:text-foreground hover:underline"
        >
          {t("mail.promo.unsubscribe")}
        </button>
      </div>
    </div>
  );
}
