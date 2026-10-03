import * as React from "react";
import { Link } from "react-router-dom";
import { Activity, Check, Loader2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { useT, type TKey } from "@/i18n";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { StandaloneShell } from "./standalone-shell";

const STEPS: { key: TKey; state: "done" | "active" | "pending" }[] = [
  { key: "pages.maintenance.steps.backup", state: "done" },
  { key: "pages.maintenance.steps.database", state: "done" },
  { key: "pages.maintenance.steps.deploy", state: "active" },
  { key: "pages.maintenance.steps.verify", state: "pending" },
];

export default function MaintenancePage() {
  const t = useT();
  const [email, setEmail] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [eta] = React.useState(() => new Date(Date.now() + 45 * 60_000));
  const progress = 68;

  return (
    <StandaloneShell>
      <div className="w-full max-w-xl text-center">
        <div className="relative mx-auto mb-6 flex size-20 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-dashed border-primary/30 [animation-duration:8s]" />
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-overlay">
            <Wrench className="size-7" />
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("pages.maintenance.title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t("pages.maintenance.body")}</p>

        <div className="mt-8 rounded-2xl border bg-card p-5 text-start shadow-card">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">{t("pages.maintenance.progress")}</span>
            <span className="numeric font-semibold text-primary">{formatNumber(progress / 100, { style: "percent" })}</span>
          </div>
          <Progress value={progress} />
          <p className="mt-2 text-xs text-muted-foreground">
            {t("pages.maintenance.eta", { time: formatDate(eta, { hour: "numeric", minute: "2-digit" }) })}
          </p>
          <ol className="mt-5 space-y-3">
            {STEPS.map((s) => (
              <li key={s.key} className="flex items-center gap-3 text-sm">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full",
                    s.state === "done" && "bg-success text-success-foreground",
                    s.state === "active" && "bg-primary/15 text-primary",
                    s.state === "pending" && "border-2 border-dashed border-muted-foreground/30",
                  )}
                >
                  {s.state === "done" && <Check className="size-3.5" strokeWidth={3} />}
                  {s.state === "active" && <Loader2 className="size-3.5 animate-spin" />}
                </span>
                <span className={cn(s.state === "pending" && "text-muted-foreground", s.state === "active" && "font-medium")}>{t(s.key)}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6">
          {done ? (
            <Alert variant="success">{t("pages.maintenance.subscribed")}</Alert>
          ) : (
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (/\S+@\S+\.\S+/.test(email)) setDone(true);
              }}
            >
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("pages.maintenance.emailPlaceholder")}
                aria-label={t("pages.maintenance.emailPlaceholder")}
                className="h-10 sm:flex-1"
              />
              <Button type="submit" size="lg">
                {t("pages.maintenance.notify")}
              </Button>
            </form>
          )}
        </div>
        <Link to="/help" className="mt-6 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <Activity className="size-4" /> {t("pages.maintenance.statusPage")}
        </Link>
      </div>
    </StandaloneShell>
  );
}
