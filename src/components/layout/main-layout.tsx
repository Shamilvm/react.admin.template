import * as React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ChevronLeft, X } from "lucide-react";
import { AppShell } from "./app-shell";
import { Navbar } from "./navbar";
import { CommandPalette } from "./command-palette";
import { NAV_SECTIONS } from "./nav-config";
import {
  Sidebar, SidebarBrand, SidebarBody, SidebarSection,
  SidebarItem, SidebarFooter,
} from "./sidebar";
import { useUIStore } from "@/store/ui.store";
import { usePack } from "@/lib/theme/packs";
import { Badge } from "@/components/ui/badge";
import { useI18n, useT } from "@/i18n";
import { cn } from "@/lib/utils";

function SidebarNav({ collapsed }: { collapsed: boolean }) {
  const t = useT();
  return (
    <SidebarBody>
      {NAV_SECTIONS.map((section) => (
        <SidebarSection key={section.labelKey} label={t(section.labelKey)}>
          {section.items.map((item) => (
            <SidebarItem
              key={item.to}
              icon={<item.icon />}
              label={t(item.labelKey)}
              to={item.to}
              end={item.end}
              badge={
                item.badge && !collapsed ? (
                  <Badge variant="destructive">{item.badge}</Badge>
                ) : undefined
              }
            />
          ))}
        </SidebarSection>
      ))}
    </SidebarBody>
  );
}

function Brand() {
  const t = useT();
  return <SidebarBrand logo="A" name={t("common.appName")} caption={t("common.appCaption")} />;
}

function DesktopSidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const t = useT();
  const { layout } = usePack();
  const toggleLabel = sidebarCollapsed ? t("layout.sidebar.expandSidebar") : t("layout.sidebar.collapseSidebar");

  return (
    <Sidebar
      variant={layout.sidebar}
      rounded={layout.sidebarRounded}
      collapsed={sidebarCollapsed}
      className={cn("hidden lg:flex", layout.sidebarClassName)}
    >
      <Brand />
      <SidebarNav collapsed={sidebarCollapsed} />
      <SidebarFooter>
        <button
          onClick={toggleSidebar}
          className={cn(
            "mx-2 flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2",
            layout.sidebar === "rail"
              ? "text-white/60 hover:bg-white/10 hover:text-white focus-visible:ring-white/20"
              : "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring",
            sidebarCollapsed && "justify-center px-0",
          )}
          title={toggleLabel}
          aria-label={toggleLabel}
        >
          <ChevronLeft
            className={cn("size-4 transition-transform", sidebarCollapsed && "rotate-180")}
          />
          {!sidebarCollapsed && <span className="text-sm">{t("layout.sidebar.collapse")}</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}

function MobileSidebar() {
  const { mobileNavOpen, setMobileNavOpen } = useUIStore();
  const t = useT();
  const { layout } = usePack();
  const close = React.useCallback(() => setMobileNavOpen(false), [setMobileNavOpen]);

  React.useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onResize = () => {
      if (window.matchMedia("(min-width: 1024px)").matches) close();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen, close]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 lg:hidden",
        mobileNavOpen ? "pointer-events-auto" : "pointer-events-none",
      )}
      aria-hidden={!mobileNavOpen}
    >
      <div
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          mobileNavOpen ? "opacity-100" : "opacity-0",
        )}
        onClick={close}
      />
      <Sidebar
        variant={layout.sidebar}
        collapsed={false}
        width="w-[min(18rem,85vw)]"
        className={cn(
          "absolute inset-y-0 start-0 h-full transition-transform duration-300 ease-swift",
          mobileNavOpen ? "shadow-overlay" : "shadow-none",
          layout.sidebar === "panel" && "border-e-0",
          mobileNavOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between pe-2">
          <Brand />
          <button
            type="button"
            onClick={close}
            className={cn(
              "flex size-8 items-center justify-center rounded-md",
              layout.sidebar === "rail"
                ? "text-white/70 hover:bg-white/10 hover:text-white"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            aria-label={t("layout.sidebar.closeNavigation")}
          >
            <X className="size-4" />
          </button>
        </div>
        <SidebarNav collapsed={false} />
      </Sidebar>
    </div>
  );
}

export function MainLayout() {
  const { pathname } = useLocation();
  const { locale } = useI18n();
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  React.useEffect(() => {
    setMobileNavOpen(false);
    document.getElementById("main-content")?.scrollTo({ top: 0 });
  }, [pathname, setMobileNavOpen]);

  return (
    <>
      <AppShell
        sidebar={
          <>
            <DesktopSidebar />
            <MobileSidebar />
          </>
        }
        navbar={<Navbar />}
      >
        {/* Remount on language change so memoised, locale-formatted values refresh. */}
        <React.Fragment key={locale}>
          <Outlet />
        </React.Fragment>
      </AppShell>
      <CommandPalette />
    </>
  );
}
