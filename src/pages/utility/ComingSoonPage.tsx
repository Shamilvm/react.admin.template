import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BellRing, CheckCircle2, Github, Linkedin, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import { StandaloneShell } from "./standalone-shell";

const UNITS = ["days", "hours", "minutes", "seconds"] as const;

function useCountdown(target: number) {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

export default function ComingSoonPage() {
  const t = useT();
  const [target] = React.useState(() => Date.now() + 23 * 86_400_000 + 9 * 3_600_000 + 41 * 60_000);
  const left = useCountdown(target);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState(false);
  const [done, setDone] = React.useState(false);

  return (
    <StandaloneShell>
      <div className="w-full max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" /> {t("pages.comingSoon.badge")}
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">{t("pages.comingSoon.title")}</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">{t("pages.comingSoon.body")}</p>

        <div className="mx-auto mt-10 grid max-w-lg grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
          {UNITS.map((u) => (
            <div key={u} className="rounded-2xl border bg-card px-1 py-4 shadow-card sm:py-5">
              <p className="numeric text-3xl font-bold tabular-nums sm:text-5xl">
                {formatNumber(left[u], { minimumIntegerDigits: 2 })}
              </p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
                {t(`pages.comingSoon.units.${u}`)}
              </p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-md">
          {done ? (
            <p className="flex items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">
              <CheckCircle2 className="size-4" /> {t("pages.comingSoon.subscribed")}
            </p>
          ) : (
            <form
              noValidate
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                const ok = /\S+@\S+\.\S+/.test(email);
                setError(!ok);
                if (ok) setDone(true);
              }}
            >
              <Input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(false);
                }}
                invalid={error}
                placeholder={t("pages.comingSoon.emailPlaceholder")}
                aria-label={t("pages.comingSoon.emailPlaceholder")}
                className="h-11 sm:flex-1"
              />
              <Button type="submit" size="lg" className="h-11">
                <BellRing /> {t("pages.comingSoon.notify")}
              </Button>
            </form>
          )}
          <p className={error ? "mt-2 text-xs text-destructive" : "mt-2 text-xs text-muted-foreground"}>
            {error ? t("pages.comingSoon.invalidEmail") : t("pages.comingSoon.privacy")}
          </p>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          {[Twitter, Github, Linkedin].map((Icon, i) => (
            <a
              key={i}
              href="#"
              onClick={(e) => e.preventDefault()}
              className="flex size-10 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              aria-label={["Twitter", "GitHub", "LinkedIn"][i]}
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
        <Link to="/dashboard" className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> {t("pages.comingSoon.back")}
        </Link>
      </div>
    </StandaloneShell>
  );
}
