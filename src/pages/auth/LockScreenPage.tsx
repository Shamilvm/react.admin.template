import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, LockOpen } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Alert } from "@/components/ui/alert";
import { useI18n } from "@/i18n";
import { useAuthStore } from "@/store/auth.store";
import { formatDate } from "@/lib/utils";
import { AuthLayout } from "./auth-layout";

export default function LockScreenPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [lockedAt] = React.useState(() => new Date());
  const name = user?.name ?? "Alice Johnson";

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setBusy(false);
    if (password === "admin") navigate(user ? "/dashboard" : "/login", { replace: true });
    else {
      setError(true);
      setPassword("");
    }
  };

  return (
    <AuthLayout variant="centered">
      <div className="text-center">
        <div className="relative mx-auto w-fit">
          <Avatar name={name} src={user?.avatarUrl} size="xl" className="size-20 text-2xl ring-4 ring-primary/15" />
          <span className="absolute -bottom-1 -end-1 flex size-7 items-center justify-center rounded-full bg-foreground text-background ring-4 ring-card">
            <Lock className="size-3.5" />
          </span>
        </div>
        <h1 className="mt-4 text-xl font-bold">{name}</h1>
        <p className="text-sm text-muted-foreground">{user?.email ?? "admin@example.com"}</p>
        <p className="mt-3 inline-flex rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {t("auth.lock.lockedAt", { time: formatDate(lockedAt, { hour: "numeric", minute: "2-digit" }) })}
        </p>
      </div>

      <form onSubmit={unlock} className="mt-6 space-y-4">
        <p className="text-center text-sm font-medium">{t("auth.lock.subtitle")}</p>
        {error && <Alert variant="destructive">{t("auth.lock.wrong")}</Alert>}
        <PasswordInput
          aria-label={t("auth.password")}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(false);
          }}
          placeholder="••••••••"
          autoComplete="current-password"
          autoFocus
        />
        <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!password}>
          {!busy && <LockOpen />} {t("auth.lock.unlock")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.lock.notYou")}{" "}
        <Link to="/login" onClick={() => signOut()} className="font-medium text-primary hover:underline">
          {t("auth.lock.switchAccount")}
        </Link>
      </p>
    </AuthLayout>
  );
}
