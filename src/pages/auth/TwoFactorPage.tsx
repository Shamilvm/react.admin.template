import * as React from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import { OtpInput } from "@/components/fields";
import { useI18n } from "@/i18n";
import { useAuthStore } from "@/store/auth.store";
import { AuthHeading, AuthLayout, BackToSignIn, ResendButton } from "./auth-layout";

type Mode = "app" | "sms" | "backup";

const DEMO_CODE = "123456";

export default function TwoFactorPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { toast } = useToast();
  const signIn = useAuthStore((s) => s.signIn);
  const [mode, setMode] = React.useState<Mode>("app");
  const [code, setCode] = React.useState("");
  const [backup, setBackup] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [verifying, setVerifying] = React.useState(false);

  const verify = React.useCallback(
    async (value: string) => {
      setError(null);
      const valid = mode === "backup" ? /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(value.trim()) : value === DEMO_CODE;
      if (mode !== "backup" && value.length < 6) return setError(t("auth.validation.code"));
      if (mode === "backup" && !valid) return setError(t("auth.validation.backupCode"));
      setVerifying(true);
      await new Promise((r) => setTimeout(r, 700));
      setVerifying(false);
      if (!valid) {
        setError(t("auth.validation.codeInvalid"));
        setCode("");
        return;
      }
      signIn({ id: "u1", name: "Alice Johnson", email: "admin@example.com", role: "admin" }, "mock-jwt-token");
      navigate("/dashboard", { replace: true });
    },
    [mode, navigate, signIn, t],
  );

  // Submit as soon as the last digit is typed or pasted.
  React.useEffect(() => {
    if (mode !== "backup" && code.length === 6) void verify(code);
  }, [code, mode, verify]);

  const switchTo = (next: Mode) => {
    setMode(next);
    setCode("");
    setBackup("");
    setError(null);
  };

  const icon = mode === "app" ? <Smartphone /> : mode === "sms" ? <MessageSquareText /> : <KeyRound />;
  const subtitle =
    mode === "app" ? t("auth.twoFactor.subtitle") : mode === "sms" ? t("auth.twoFactor.smsSubtitle", { last4: "4821" }) : t("auth.twoFactor.backupSubtitle");

  return (
    <AuthLayout>
      <AuthHeading icon={icon} title={mode === "backup" ? t("auth.twoFactor.backupTitle") : t("auth.twoFactor.title")} subtitle={subtitle} />

      <form
        className="mt-8 space-y-5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void verify(mode === "backup" ? backup : code);
        }}
      >
        {error && <Alert variant="destructive">{error}</Alert>}

        {mode === "backup" ? (
          <Input
            aria-label={t("auth.twoFactor.backupTitle")}
            value={backup}
            onChange={(e) => setBackup(e.target.value.toUpperCase())}
            placeholder={t("auth.twoFactor.backupPlaceholder")}
            className="h-11 text-center font-mono text-lg tracking-widest"
            dir="ltr"
            autoFocus
          />
        ) : (
          <div className="flex justify-center">
            <OtpInput id="otp" value={code} onChange={setCode} invalid={!!error} disabled={verifying} />
          </div>
        )}

        <Checkbox label={t("auth.twoFactor.trust")} defaultChecked />

        <Button type="submit" size="lg" className="w-full" loading={verifying}>
          {!verifying && <ShieldCheck />}
          {t("auth.twoFactor.submit")}
        </Button>
      </form>

      {mode !== "backup" && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t("auth.twoFactor.noCode")}{" "}
          <ResendButton onResend={() => toast({ title: t("auth.twoFactor.resentTitle"), tone: "success" })} />
        </p>
      )}

      <div className="mt-6 space-y-2 border-t pt-6 text-center text-sm">
        {mode !== "app" && (
          <button type="button" className="block w-full text-primary hover:underline" onClick={() => switchTo("app")}>
            {t("auth.twoFactor.useApp")}
          </button>
        )}
        {mode !== "sms" && (
          <button type="button" className="block w-full text-primary hover:underline" onClick={() => switchTo("sms")}>
            {t("auth.twoFactor.useSms")}
          </button>
        )}
        {mode !== "backup" && (
          <button type="button" className="block w-full text-primary hover:underline" onClick={() => switchTo("backup")}>
            {t("auth.twoFactor.useBackup")}
          </button>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        {t("auth.twoFactor.demo")} <span className="font-mono font-medium text-foreground">{DEMO_CODE}</span>
      </p>
      <div className="mt-4 text-center">
        <BackToSignIn />
      </div>
    </AuthLayout>
  );
}
