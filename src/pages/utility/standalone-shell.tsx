import type * as React from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import { useT } from "@/i18n";
import { LanguageSwitch } from "@/pages/auth/auth-layout";

/** Full-screen frame for pages shown outside the app shell (500, maintenance, coming soon). */
export function StandaloneShell({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="relative flex min-h-screen min-h-dvh flex-col bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <header className="relative flex items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LayoutDashboard className="size-4" />
          </span>
          <span className="font-bold">{t("common.appName")}</span>
        </Link>
        <LanguageSwitch />
      </header>
      <main className="relative flex flex-1 items-center justify-center px-5 pb-16 pt-6">{children}</main>
    </div>
  );
}
