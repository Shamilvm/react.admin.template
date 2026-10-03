import * as React from "react";
import { Link } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, CircleCheckBig, LockKeyhole, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { FormField } from "@/components/ui/form-field";
import { PasswordStrength } from "@/components/fields";
import { useI18n, type TFunction, type TKey } from "@/i18n";
import { cn } from "@/lib/utils";
import { AuthHeading, AuthLayout, BackToSignIn } from "./auth-layout";

const RULES: { key: TKey; test: (p: string) => boolean }[] = [
  { key: "auth.reset.rules.length", test: (p) => p.length >= 8 },
  { key: "auth.reset.rules.case", test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { key: "auth.reset.rules.number", test: (p) => /\d/.test(p) },
  { key: "auth.reset.rules.symbol", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const makeSchema = (t: TFunction) =>
  z
    .object({
      password: z.string().min(8, t("auth.validation.passwordStrong")),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: t("auth.validation.passwordMatch") });

type ResetForm = z.infer<ReturnType<typeof makeSchema>>;

export default function ResetPasswordPage() {
  const { t } = useI18n();
  const [done, setDone] = React.useState(false);
  const schema = React.useMemo(() => makeSchema(t), [t]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });
  const password = useWatch({ control, name: "password" });

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    setDone(true);
  };

  if (done) {
    return (
      <AuthLayout>
        <AuthHeading icon={<CircleCheckBig />} title={t("auth.reset.doneTitle")} subtitle={t("auth.reset.doneBody")} />
        <Link to="/login" className={buttonVariants({ size: "lg", className: "mt-8 w-full" })}>
          {t("auth.signIn")}
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthHeading icon={<LockKeyhole />} title={t("auth.reset.title")} subtitle={t("auth.reset.subtitle")} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
        <FormField label={t("auth.reset.newPassword")} htmlFor="reset-password" required error={errors.password?.message}>
          <PasswordInput id="reset-password" autoComplete="new-password" placeholder="••••••••" {...register("password")} />
        </FormField>
        {password && <PasswordStrength password={password} />}
        <ul className="grid grid-cols-1 gap-1.5 rounded-lg bg-muted/50 p-3 text-xs sm:grid-cols-2">
          {RULES.map((rule) => {
            const ok = rule.test(password);
            return (
              <li key={rule.key} className={cn("flex items-center gap-1.5", ok ? "text-success" : "text-muted-foreground")}>
                {ok ? <Check className="size-3.5 shrink-0" /> : <X className="size-3.5 shrink-0" />}
                {t(rule.key)}
              </li>
            );
          })}
        </ul>
        <FormField label={t("auth.reset.confirm")} htmlFor="reset-confirm" required error={errors.confirm?.message}>
          <PasswordInput id="reset-confirm" autoComplete="new-password" placeholder="••••••••" {...register("confirm")} />
        </FormField>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("auth.reset.submit")}
        </Button>
      </form>
      <div className="mt-8 text-center">
        <BackToSignIn />
      </div>
    </AuthLayout>
  );
}
