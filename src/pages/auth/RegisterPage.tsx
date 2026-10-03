import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { FormField } from "@/components/ui/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import { PasswordStrength } from "@/components/fields";
import { useI18n, type TFunction } from "@/i18n";
import { AuthHeading, AuthLayout } from "./auth-layout";

const makeSchema = (t: TFunction) =>
  z
    .object({
      name: z.string().trim().min(2, t("auth.validation.nameMin")),
      email: z.string().email(t("auth.validation.email")),
      company: z.string().trim(),
      password: z.string().min(8, t("auth.validation.passwordStrong")),
      confirm: z.string(),
      terms: z.boolean().refine(Boolean, t("auth.validation.terms")),
    })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: t("auth.validation.passwordMatch") });

type RegisterForm = z.infer<ReturnType<typeof makeSchema>>;

export default function RegisterPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { toast } = useToast();
  const schema = React.useMemo(() => makeSchema(t), [t]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", company: "", password: "", confirm: "", terms: false },
  });
  const password = useWatch({ control, name: "password" });

  const onSubmit = async (values: RegisterForm) => {
    await new Promise((r) => setTimeout(r, 700));
    navigate(`/verify-email?email=${encodeURIComponent(values.email)}`);
  };

  return (
    <AuthLayout>
      <AuthHeading title={t("auth.register.title")} subtitle={t("auth.register.subtitle")} />

      <div className="mt-6 grid grid-cols-2 gap-3">
        {["Google", "GitHub"].map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => toast({ title: t("auth.socialTitle", { provider }), description: t("auth.socialBody"), tone: "info" })}
            className="flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-accent"
          >
            {provider}
          </button>
        ))}
      </div>
      <div className="relative mt-6 flex items-center">
        <div className="flex-1 border-t" />
        <span className="mx-3 text-xs text-muted-foreground">{t("auth.orContinueWith")}</span>
        <div className="flex-1 border-t" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={t("auth.register.name")} htmlFor="reg-name" required error={errors.name?.message}>
            <Input id="reg-name" autoComplete="name" placeholder={t("auth.register.namePlaceholder")} invalid={!!errors.name} {...register("name")} />
          </FormField>
          <FormField label={t("auth.register.company")} htmlFor="reg-company">
            <Input id="reg-company" autoComplete="organization" placeholder={t("auth.register.companyPlaceholder")} {...register("company")} />
          </FormField>
        </div>
        <FormField label={t("auth.email")} htmlFor="reg-email" required error={errors.email?.message}>
          <Input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com" invalid={!!errors.email} {...register("email")} />
        </FormField>
        <FormField label={t("auth.password")} htmlFor="reg-password" required error={errors.password?.message}>
          <PasswordInput id="reg-password" autoComplete="new-password" placeholder="••••••••" {...register("password")} />
        </FormField>
        {password && <PasswordStrength password={password} />}
        <FormField label={t("auth.register.confirm")} htmlFor="reg-confirm" required error={errors.confirm?.message}>
          <PasswordInput id="reg-confirm" autoComplete="new-password" placeholder="••••••••" {...register("confirm")} />
        </FormField>
        <div>
          <Checkbox label={t("auth.register.terms")} {...register("terms")} />
          {errors.terms && <p className="mt-1 text-xs text-destructive">{errors.terms.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("auth.register.submit")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">
          {t("auth.signIn")}
        </Link>
      </p>
    </AuthLayout>
  );
}
