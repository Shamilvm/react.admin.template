import { Link, useSearchParams } from "react-router-dom";
import { Mail, MailOpen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useI18n } from "@/i18n";
import { AuthLayout, BackToSignIn, ResendButton } from "./auth-layout";

export default function VerifyEmailPage() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const email = params.get("email") || "jane@example.com";

  return (
    <AuthLayout variant="centered">
      <div className="text-center">
        <div className="relative mx-auto mb-6 flex size-20 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/10 [animation-duration:2.4s]" />
          <span className="relative flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MailOpen className="size-9" />
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{t("auth.verify.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("auth.verify.subtitle")}</p>
        <p className="mt-1 break-all font-medium">{email}</p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("auth.verify.body")}</p>

        <div className="mt-8 space-y-3">
          <a href="mailto:" className={buttonVariants({ size: "lg", className: "w-full" })}>
            <Mail /> {t("auth.verify.openMail")}
          </a>
          <Link to="/email-verified" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
            {t("auth.verify.continue")}
          </Link>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          {t("auth.forgot.noEmail")}{" "}
          <ResendButton onResend={() => toast({ title: t("auth.verify.resentTitle"), description: email, tone: "success" })} />
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("auth.verify.wrongEmail")}{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            {t("auth.verify.changeEmail")}
          </Link>
        </p>
        <div className="mt-6 border-t pt-6">
          <BackToSignIn />
        </div>
      </div>
    </AuthLayout>
  );
}
