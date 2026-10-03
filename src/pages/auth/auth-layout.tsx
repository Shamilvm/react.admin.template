import * as React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Languages, LayoutDashboard } from "lucide-react";
import { LOCALES, useI18n, type Locale } from "@/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ className }: { className?: string }) {
  const { t, locale, setLocale } = useI18n();
  return (
    <div
      className={cn("flex rounded-md border bg-card p-0.5 text-xs shadow-sm", className)}
      role="group"
      aria-label={t("common.language.change")}
    >
      <Languages className="mx-1.5 size-3.5 self-center text-muted-foreground" />
      {(Object.keys(LOCALES) as Locale[]).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
          className={
            locale === code
              ? "rounded bg-primary px-2 py-1 font-medium text-primary-foreground"
              : "rounded px-2 py-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          }
        >
          {LOCALES[code].nativeLabel}
        </button>
      ))}
    </div>
  );
}

function BrandPanel() {
  const { t } = useI18n();
  return (
    <div className="relative hidden flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-sidebar-from to-sidebar-to lg:flex">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      <div className="relative z-10 max-w-md px-12 text-white">
        <div className="mb-8 flex size-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
          <LayoutDashboard className="size-8" />
        </div>
        <h1 className="mb-4 text-4xl font-bold leading-tight">{t("auth.heroTitle")}</h1>
        <p className="text-lg leading-relaxed text-white/70">{t("auth.heroBody")}</p>
        <div className="mt-12 grid grid-cols-3 gap-6 text-center">
          {[
            { label: t("auth.statComponents"), value: "50+" },
            { label: t("auth.statPages"), value: "45+" },
            { label: t("auth.statPalettes"), value: "19" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="mt-1 text-xs text-white/60">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MobileLogo() {
  const { t } = useI18n();
  return (
    <div className="mb-8 flex items-center gap-3 lg:hidden">
      <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <LayoutDashboard className="size-5" />
      </div>
      <span className="text-lg font-bold">{t("common.appName")}</span>
    </div>
  );
}

/**
 * Shell for every auth screen. `split` pairs the form with the brand panel (sign in,
 * sign up, password reset); `centered` is a single card for status screens.
 */
export function AuthLayout({
  children,
  variant = "split",
}: {
  children: React.ReactNode;
  variant?: "split" | "centered";
}) {
  if (variant === "centered") {
    return (
      <div className="relative flex min-h-screen min-h-dvh items-center justify-center bg-muted/40 px-5 py-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:20px_20px]"
          aria-hidden="true"
        />
        <LanguageSwitch className="absolute end-4 top-4" />
        <div className="relative w-full max-w-md rounded-2xl border bg-card p-6 shadow-overlay sm:p-8">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen min-h-dvh bg-background">
      <BrandPanel />
      <div className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-6 sm:py-12 lg:px-16">
        <LanguageSwitch className="absolute end-4 top-4" />
        <div className="w-full max-w-sm">
          <MobileLogo />
          {children}
        </div>
      </div>
    </div>
  );
}

/** Title + subtitle block used at the top of each auth form. */
export function AuthHeading({ title, subtitle, icon }: { title: string; subtitle?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div>
      {icon && (
        <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary [&_svg]:size-6">
          {icon}
        </div>
      )}
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function BackToSignIn({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <Link
      to="/login"
      className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground", className)}
    >
      <ArrowLeft className="size-4" /> {t("auth.backToSignIn")}
    </Link>
  );
}

/** "Resend" link that counts down before it can be pressed again. */
export function ResendButton({ onResend, seconds = 30 }: { onResend: () => void; seconds?: number }) {
  const { t } = useI18n();
  const [left, setLeft] = React.useState(seconds);

  React.useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  return (
    <button
      type="button"
      disabled={left > 0}
      onClick={() => {
        onResend();
        setLeft(seconds);
      }}
      className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
    >
      {left > 0 ? t("auth.resendIn", { seconds: left }) : t("auth.resend")}
    </button>
  );
}
