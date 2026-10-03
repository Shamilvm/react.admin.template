import { Link } from "react-router-dom";
import { ArrowRight, Check, Palette, UserRound, UsersRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { AuthLayout } from "./auth-layout";

export default function EmailVerifiedPage() {
  const { t } = useI18n();
  const steps = [
    { icon: UserRound, label: t("auth.verified.steps.profile"), to: "/settings/profile" },
    { icon: UsersRound, label: t("auth.verified.steps.team"), to: "/users/new" },
    { icon: Palette, label: t("auth.verified.steps.theme"), to: "/settings/appearance" },
  ];

  return (
    <AuthLayout variant="centered">
      <div className="text-center">
        <div className="relative mx-auto mb-6 flex size-20 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-success/15" />
          <span className="absolute inset-2 rounded-full bg-success/25" />
          <span className="relative flex size-12 items-center justify-center rounded-full bg-success text-success-foreground shadow-lg">
            <Check className="size-7" strokeWidth={3} />
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{t("auth.verified.title")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("auth.verified.body")}</p>
      </div>

      <div className="mt-8 rounded-xl border bg-muted/30 p-2">
        <p className="px-2 pb-1 pt-1 text-xs font-medium text-muted-foreground">{t("auth.verified.steps.title")}</p>
        <ul>
          {steps.map((step, i) => (
            <li key={step.to}>
              <Link to={step.to} className="flex items-center gap-3 rounded-lg p-2 text-sm hover:bg-accent">
                <span className="flex size-8 items-center justify-center rounded-lg bg-card text-primary shadow-sm">
                  <step.icon className="size-4" />
                </span>
                <span className="flex-1 font-medium">{step.label}</span>
                <span className="text-xs text-muted-foreground">{i + 1}/3</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link to="/dashboard" className={buttonVariants({ size: "lg", className: "mt-6 w-full" })}>
        {t("auth.verified.continue")} <ArrowRight />
      </Link>
    </AuthLayout>
  );
}
