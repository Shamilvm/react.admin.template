import * as React from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, MailCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { useI18n } from "@/i18n";
import { AuthHeading, AuthLayout, BackToSignIn, ResendButton } from "./auth-layout";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const schema = React.useMemo(() => z.object({ email: z.string().email(t("auth.validation.email")) }), [t]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = async ({ email }: { email: string }) => {
    await new Promise((r) => setTimeout(r, 700));
    setSentTo(email);
  };

  return (
    <AuthLayout>
      {sentTo ? (
        <>
          <AuthHeading
            icon={<MailCheck />}
            title={t("auth.forgot.sentTitle")}
            subtitle={t("auth.forgot.sentBody", { email: sentTo })}
          />
          <Link to="/reset-password" className={buttonVariants({ size: "lg", className: "mt-8 w-full" })}>
            {t("auth.forgot.openReset")}
          </Link>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("auth.forgot.noEmail")}{" "}
            <ResendButton onResend={() => toast({ title: t("auth.forgot.resentTitle"), description: sentTo, tone: "success" })} />
          </p>
        </>
      ) : (
        <>
          <AuthHeading icon={<KeyRound />} title={t("auth.forgot.title")} subtitle={t("auth.forgot.subtitle")} />
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
            <FormField label={t("auth.email")} htmlFor="forgot-email" required error={errors.email?.message}>
              <Input id="forgot-email" type="email" autoComplete="email" placeholder="you@example.com" invalid={!!errors.email} {...register("email")} />
            </FormField>
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              {t("auth.forgot.submit")}
            </Button>
          </form>
        </>
      )}
      <div className="mt-8 text-center">
        <BackToSignIn />
      </div>
    </AuthLayout>
  );
}
