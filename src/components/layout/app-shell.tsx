import * as React from "react";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar?: React.ReactNode;
  navbar?: React.ReactNode;
  bare?: boolean;
  contentClassName?: string;
}

function AppShell({
  sidebar,
  navbar,
  bare,
  className,
  contentClassName,
  children,
  ...props
}: AppShellProps) {
  return (
    <div className={cn("pack-canvas flex h-screen h-dvh overflow-hidden bg-background", className)} {...props}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[110] focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow-overlay"
      >
        {t("common.a11y.skipToContent")}
      </a>
      {sidebar}
      <div className="flex min-w-0 flex-1 flex-col">
        {navbar}
        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            "scrollbar-slim relative flex-1 overflow-y-auto overflow-x-hidden focus:outline-none",
            !bare && "p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5 lg:p-6",
            contentClassName,
          )}
        >
          <div className={cn(!bare && "mx-auto w-full max-w-[1600px]")}>{children}</div>
        </main>
      </div>
    </div>
  );
}

export { AppShell };
