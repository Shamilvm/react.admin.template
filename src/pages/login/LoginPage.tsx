import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { FormField } from "@/components/ui/form-field";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import * as React from "react";
import { useI18n, type TFunction } from "@/i18n";
import { AuthLayout } from "@/pages/auth/auth-layout";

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
  const { t } = useI18n();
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
    <AuthLayout>
      <h2 className="text-2xl font-bold tracking-tight">{t("auth.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("auth.subtitle")}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        {error && <Alert variant="destructive">{t("auth.invalidCredentials")}</Alert>}

        <FormField
          label={t("auth.email")}
          htmlFor="login-email"
          error={errors.email?.message}
          required
        >
          <Input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            {...register("email")}
          />
        </FormField>

        <FormField
          label={t("auth.password")}
          htmlFor="login-password"
          error={errors.password?.message}
          required
        >
          <PasswordInput
            id="login-password"
            placeholder="••••••••"
            autoComplete="current-password"
            {...register("password")}
          />
        </FormField>

        <div className="flex items-center justify-between">
          <Checkbox label={t("auth.rememberMe")} {...register("remember")} />
          <Link to="/forgot-password" className="text-xs text-primary hover:underline">
            {t("auth.forgotPassword")}
          </Link>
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

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.noAccount")}{" "}
        <Link to="/register" className="font-medium text-primary hover:underline">
          {t("auth.signUp")}
        </Link>
      </p>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {t("auth.demoCredentials")}{" "}
        <span dir="ltr" className="font-mono font-medium text-foreground">
          admin@example.com / admin
        </span>
      </p>
    </AuthLayout>
  );
}
