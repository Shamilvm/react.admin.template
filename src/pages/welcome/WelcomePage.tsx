import * as React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Globe, Layers, LayoutGrid, Moon, Sparkles, Sun, Component } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Stepper } from "@/components/ui/stepper";
import { PackGrid, PackPreview } from "@/components/theme/pack-picker";
import { LanguageSwitch } from "@/pages/auth/auth-layout";
import { PACKS, usePack } from "@/lib/theme/packs";
import { PALETTES } from "@/lib/theme/palettes";
import { getLatinFont } from "@/lib/theme/fonts";
import { useUIStore, type ColorMode } from "@/store/ui.store";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

function IntroStep() {
  const { t } = useI18n();
  const features = [
    { icon: LayoutGrid, title: t("welcome.intro.features.pagesTitle", { count: 45 }), body: t("welcome.intro.features.pagesBody") },
    { icon: Layers, title: t("welcome.intro.features.packsTitle", { count: PACKS.length }), body: t("welcome.intro.features.packsBody") },
    { icon: Globe, title: t("welcome.intro.features.i18nTitle"), body: t("welcome.intro.features.i18nBody") },
    { icon: Component, title: t("welcome.intro.features.kitTitle"), body: t("welcome.intro.features.kitBody") },
  ];

  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="size-3.5" />
          {t("welcome.intro.eyebrow")}
        </span>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("welcome.intro.title", { name: t("common.appName") })}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">{t("welcome.intro.body")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body }) => (
          <Card key={title}>
            <CardContent className="space-y-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StepHeading({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-2xl space-y-2 text-center">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function FinishStep() {
  const { t } = useI18n();
  const pack = usePack();
  const { mode, setMode, palette, setPalette, font } = useUIStore();
  const modes: { id: ColorMode; icon: typeof Sun; label: string }[] = [
    { id: "light", icon: Sun, label: t("settings.appearance.mode.light") },
    { id: "dark", icon: Moon, label: t("settings.appearance.mode.dark") },
  ];

  return (
    <div className="space-y-8">
      <StepHeading title={t("welcome.finish.title")} body={t("welcome.finish.body")} />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold">{t("welcome.finish.mode")}</p>
              <div className="grid max-w-md grid-cols-2 gap-3">
                {modes.map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMode(id)}
                    aria-pressed={mode === id}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border p-3 text-sm font-medium transition-all",
                      mode === id ? "border-primary bg-primary/5 ring-2 ring-primary" : "hover:bg-muted/40",
                    )}
                  >
                    <Icon className="size-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-semibold">{t("welcome.finish.palette")}</p>
              <div className="flex flex-wrap gap-2.5">
                {PALETTES.map((p) => {
                  const name = t(`settings.appearance.palettes.items.${p.id}.name`);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPalette(p.id)}
                      title={name}
                      aria-label={name}
                      aria-pressed={palette === p.id}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full ring-offset-2 ring-offset-card transition-transform hover:scale-110",
                        palette === p.id && "ring-2 ring-foreground",
                      )}
                      style={{ background: `linear-gradient(135deg, ${p.primaryColor} 50%, ${p.accentColor} 50%)` }}
                    >
                      {palette === p.id && <Check className="size-4 text-white drop-shadow" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <PackPreview pack={pack} className="border-b" />
          <CardContent className="space-y-2 text-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("welcome.finish.summary")}</p>
            <dl className="space-y-1.5">
              {[
                [t("settings.appearance.packs.title"), t(`settings.appearance.packs.items.${pack.id}.name`)],
                [t("welcome.finish.palette"), t(`settings.appearance.palettes.items.${palette}.name`)],
                [t("settings.appearance.typography.latinTitle"), getLatinFont(font).name],
                [t("welcome.finish.mode"), mode === "dark" ? t("settings.appearance.mode.dark") : t("settings.appearance.mode.light")],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function WelcomePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const completeOnboarding = useUIStore((s) => s.completeOnboarding);
  const [step, setStep] = React.useState(0);

  const steps = [
    { id: "intro", label: t("welcome.steps.intro") },
    { id: "pack", label: t("welcome.steps.pack") },
    { id: "finish", label: t("welcome.steps.finish") },
  ];
  const last = step === steps.length - 1;

  const finish = () => {
    completeOnboarding();
    navigate("/dashboard", { replace: true });
  };

  React.useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  return (
    <div className="pack-canvas flex min-h-screen min-h-dvh flex-col bg-background">
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <span className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            A
          </span>
          {t("common.appName")}
        </span>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <Button variant="ghost" size="sm" onClick={finish}>
            {t("welcome.skip")}
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pb-8 sm:px-8">
        <Stepper steps={steps} activeStep={step} className="mx-auto w-full max-w-md" />

        <div key={step} className="flex flex-1 flex-col justify-center animate-fade-in">
          {step === 0 && <IntroStep />}
          {step === 1 && (
            <div className="space-y-8">
              <StepHeading title={t("welcome.pack.title")} body={t("welcome.pack.body")} />
              <PackGrid />
            </div>
          )}
          {step === 2 && <FinishStep />}
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-6">
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)} className={cn(step === 0 && "invisible")}>
            <ArrowLeft />
            {t("welcome.back")}
          </Button>
          <Button onClick={last ? finish : () => setStep((s) => s + 1)}>
            {step === 0 ? t("welcome.intro.cta") : last ? t("welcome.getStarted") : t("welcome.next")}
            {last ? <Check /> : <ArrowRight />}
          </Button>
        </div>
      </main>
    </div>
  );
}
