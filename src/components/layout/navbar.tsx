import { Menu, Moon, Sun, Settings, Search, LogOut, User, Palette, Languages, Check, Lock, Layers, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { useUIStore } from "@/store/ui.store";
import { useAuthStore } from "@/store/auth.store";
import { Tooltip } from "@/components/ui/tooltip";
import { useIsDesktop } from "@/hooks/use-media-query";
import { LOCALES, useI18n, type Locale } from "@/i18n";
import { PACKS, applyPack, usePack } from "@/lib/theme/packs";
import { PackSwatch } from "@/components/theme/pack-picker";
import { NotificationsMenu } from "./notifications-menu";

export interface NavbarProps {
  className?: string;
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

function LanguageMenu() {
  const { locale, setLocale, t } = useI18n();
  return (
    <DropdownMenu
      bare
      ariaLabel={t("common.language.change")}
      align="right"
      className="[&>button]:rounded-md"
      trigger={
        <span className="flex h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:h-8">
          <Languages className="size-4" />
          <span className="hidden uppercase sm:inline">{locale}</span>
        </span>
      }
      header={
        <p className="px-3 pt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          {t("common.language.label")}
        </p>
      }
      items={(Object.keys(LOCALES) as Locale[]).map((code) => ({
        label: `${LOCALES[code].flag}  ${LOCALES[code].nativeLabel}`,
        selected: code === locale,
        icon: code === locale ? <Check /> : <span className="block size-4" />,
        onClick: () => setLocale(code),
      }))}
    />
  );
}

function PackMenu() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const active = usePack();
  const resetOnboarding = useUIStore((s) => s.resetOnboarding);

  return (
    <DropdownMenu
      bare
      ariaLabel={t("layout.navbar.designPack")}
      align="right"
      className="[&>button]:rounded-md"
      trigger={
        <span className="flex h-9 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:h-8">
          <Layers className="size-4" />
          <span className="hidden xl:inline">{t(`settings.appearance.packs.items.${active.id}.name`)}</span>
        </span>
      }
      header={
        <p className="px-3 pt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          {t("layout.navbar.designPack")}
        </p>
      }
      items={[
        ...PACKS.map((pack) => ({
          label: t(`settings.appearance.packs.items.${pack.id}.name`),
          selected: pack.id === active.id,
          icon: pack.id === active.id ? <Check /> : <PackSwatch pack={pack} />,
          onClick: () => applyPack(pack.id),
        })),
        { separator: true },
        { label: t("layout.navbar.appearanceSettings"), icon: <Palette />, onClick: () => navigate("/settings/appearance") },
        {
          label: t("layout.navbar.showIntro"),
          icon: <Sparkles />,
          onClick: () => {
            resetOnboarding();
            navigate("/welcome");
          },
        },
      ]}
    />
  );
}

function Navbar({ className }: NavbarProps) {
  const { toggleSidebar, setMobileNavOpen, toggleMode, mode, setCommandPaletteOpen } = useUIStore();
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const { t } = useI18n();
  const userName = user?.name ?? "User";
  const { layout } = usePack();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4",
        layout.navbarClassName,
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-9 lg:size-7"
          onClick={() => (isDesktop ? toggleSidebar() : setMobileNavOpen(true))}
          aria-label={isDesktop ? t("layout.sidebar.toggleSidebar") : t("layout.sidebar.openNavigation")}
        >
          <Menu />
        </Button>

        <span className="flex items-center gap-2 font-semibold lg:hidden">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            A
          </span>
          <span className="hidden text-sm min-[400px]:inline">{t("common.appName")}</span>
        </span>

        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="ms-2 hidden h-9 w-full max-w-sm items-center gap-2 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-muted md:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-start">{t("layout.navbar.searchPages")}</span>
          <kbd dir="ltr" className="rounded border bg-muted px-1.5 font-mono text-[10px] font-medium">
            {isMac ? "⌘" : "Ctrl"} K
          </kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-9 md:hidden"
          onClick={() => setCommandPaletteOpen(true)}
          aria-label={t("layout.navbar.search")}
        >
          <Search />
        </Button>

        <PackMenu />

        <LanguageMenu />

        <Tooltip content={mode === "dark" ? t("common.theme.light") : t("common.theme.dark")}>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 sm:size-8"
            onClick={toggleMode}
            aria-label={t("common.theme.toggle")}
          >
            {mode === "dark" ? <Sun /> : <Moon />}
          </Button>
        </Tooltip>

        <NotificationsMenu />

        <Tooltip content={t("layout.navbar.settings")}>
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-8 sm:inline-flex"
            onClick={() => navigate("/settings/profile")}
            aria-label={t("layout.navbar.settings")}
          >
            <Settings />
          </Button>
        </Tooltip>

        <div className="ms-1">
          <DropdownMenu
            bare
            ariaLabel={t("layout.navbar.accountMenu")}
            trigger={
              <Avatar
                name={userName}
                src={user?.avatarUrl}
                size="sm"
                className="cursor-pointer ring-2 ring-transparent transition-all hover:ring-primary"
              />
            }
            align="right"
            header={
              <div className="px-3 py-2">
                <p className="truncate text-sm font-semibold">{userName}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            }
            items={[
              { label: t("layout.navbar.profile"), icon: <User />, onClick: () => navigate("/settings/profile") },
              { label: t("layout.navbar.appearance"), icon: <Palette />, onClick: () => navigate("/settings/appearance") },
              { label: t("layout.nav.lockScreen"), icon: <Lock />, onClick: () => navigate("/lock-screen") },
              { separator: true },
              {
                label: t("layout.navbar.signOut"),
                icon: <LogOut />,
                tone: "destructive",
                onClick: () => {
                  signOut();
                  navigate("/login", { replace: true });
                },
              },
            ]}
          />
        </div>
      </div>
    </header>
  );
}

export { Navbar };
