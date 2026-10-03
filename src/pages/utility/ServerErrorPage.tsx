import * as React from "react";
import { Link } from "react-router-dom";
import { Activity, Copy, Home, LifeBuoy, RotateCw, ServerCrash } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n";
import { StandaloneShell } from "./standalone-shell";

export default function ServerErrorPage() {
  const t = useT();
  const { toast } = useToast();
  const [ref] = React.useState(() => `ERR-${Date.now().toString(36).toUpperCase().slice(-6)}-5XX`);

  return (
    <StandaloneShell>
      <div className="w-full max-w-lg text-center">
        <div className="relative mx-auto mb-6 w-fit">
          <span className="select-none bg-gradient-to-b from-destructive/40 to-destructive/5 bg-clip-text text-[7rem] font-extrabold leading-none tracking-tighter text-transparent sm:text-[9rem]">
            500
          </span>
          <span className="absolute inset-x-0 bottom-2 mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive text-destructive-foreground shadow-overlay">
            <ServerCrash className="size-7" />
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("pages.serverError.title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t("pages.serverError.body")}</p>

        <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-xs">
          <span className="text-muted-foreground">{t("pages.serverError.reference")}</span>
          <code dir="ltr" className="font-mono font-semibold">{ref}</code>
          <button
            type="button"
            aria-label={t("common.actions.copy")}
            onClick={() => {
              void navigator.clipboard?.writeText(ref).catch(() => undefined);
              toast({ title: t("common.actions.copied"), description: ref, tone: "success" });
            }}
            className="text-muted-foreground hover:text-foreground"
          >
            <Copy className="size-3.5" />
          </button>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={() => window.location.reload()}>
            <RotateCw /> {t("pages.serverError.retry")}
          </Button>
          <Link to="/dashboard" className={buttonVariants({ variant: "outline" })}>
            <Home /> {t("pages.serverError.home")}
          </Link>
        </div>
        <div className="mt-6 flex justify-center gap-6 text-sm">
          <Link to="/help" className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <LifeBuoy className="size-4" /> {t("pages.serverError.support")}
          </Link>
          <Link to="/maintenance" className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <Activity className="size-4" /> {t("pages.serverError.status")}
          </Link>
        </div>
      </div>
    </StandaloneShell>
  );
}
