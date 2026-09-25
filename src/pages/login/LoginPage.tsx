import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useLocation } from "react-router-dom";
import { Languages, LayoutDashboard } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { FormField } from "@/components/ui/form-field";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import * as React from "react";
import { LOCALES, useI18n, type Locale, type TFunction } from "@/i18n";

const makeLoginSchema = (t: TFunction) =>
  z.object({
    email: z.string().email(t("auth.validation.email")),
    password: z.string().min(4, t("auth.validation.passwordMin")),
    remember: z.boolean().optional(),
  });

type LoginForm = z.infer<ReturnType<typeof makeLoginSchema>>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const signIn = useAuthStore((s) => s.signIn);
  const { toast } = useToast();
  const { t, locale, setLocale } = useI18n();
  const loginSchema = React.useMemo(() => makeLoginSchema(t), [t]);
  const [error, setError] = React.useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "admin@example.com", password: "admin" },
  });

  async function onSubmit(data: LoginForm) {
    setError(false);
    await new Promise((r) => setTimeout(r, 600));
    if (data.email === "admin@example.com" && data.password === "admin") {
      signIn(
        { id: "u1", name: "Alice Johnson", email: data.email, role: "admin" },
        "mock-jwt-token",
      );
      navigate(from, { replace: true });
    } else {
      setError(true);
    }
  }

  return (
    <div className="flex min-h-screen min-h-dvh bg-background">
      {/* Left — brand panel */}
      <div className="relative hidden flex-1 items-center justify-center overflow-hidden lg:flex bg-gradient-to-br from-sidebar-from to-sidebar-to">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "60px 60px" }}
        />
        <div className="relative z-10 max-w-md px-12 text-white">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm mb-8">
            <LayoutDashboard className="size-8" />
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            {t("auth.heroTitle")}
          </h1>
          <p className="text-lg text-white/70 leading-relaxed">
            {t("auth.heroBody")}
          </p>

          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            {[
              { label: t("auth.statComponents"), value: "50+" },
              { label: t("auth.statPages"), value: "22" },
              { label: t("auth.statPalettes"), value: "19" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-white/60 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — login form */}
      <div className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-6 sm:py-12 lg:px-16">
        <div className="absolute end-4 top-4 flex rounded-md border bg-card p-0.5 text-xs shadow-sm" role="group" aria-label={t("common.language.change")}>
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
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <LayoutDashboard className="size-5" />
            </div>
            <span className="text-lg font-bold">{t("common.appName")}</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">{t("auth.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("auth.subtitle")}
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
            {error && <Alert variant="destructive">{t("auth.invalidCredentials")}</Alert>}

            <FormField label={t("auth.email")} htmlFor="login-email" error={errors.email?.message} required>
              <Input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email")}
              />
            </FormField>

            <FormField label={t("auth.password")} htmlFor="login-password" error={errors.password?.message} required>
              <PasswordInput
                id="login-password"
                placeholder="••••••••"
                autoComplete="current-password"
                {...register("password")}
              />
            </FormField>

            <div className="flex items-center justify-between">
              <Checkbox label={t("auth.rememberMe")} {...register("remember")} />
              <button
                type="button"
                className="text-xs text-primary hover:underline"
                onClick={() =>
                  toast({
                    title: t("auth.resetSentTitle"),
                    description: t("auth.resetSentBody"),
                    tone: "info",
                  })
                }
              >
                {t("auth.forgotPassword")}
              </button>
            </div>

            <Button type="submit" className="w-full" loading={isSubmitting} size="lg">
              {t("auth.submit")}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative flex items-center">
              <div className="flex-1 border-t" />
              <span className="mx-3 text-xs text-muted-foreground">{t("auth.orContinueWith")}</span>
              <div className="flex-1 border-t" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {["Google", "GitHub"].map((provider) => (
                <button
                  key={provider}
                  type="button"
                  onClick={() =>
                    toast({
                      title: t("auth.socialTitle", { provider }),
                      description: t("auth.socialBody"),
                      tone: "info",
                    })
                  }
                  className="flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-accent"
                >
                  {provider}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            {t("auth.demoCredentials")} <span dir="ltr" className="font-mono font-medium text-foreground">admin@example.com / admin</span>
          </p>
        </div>
      </div>
    </div>
  );
}
