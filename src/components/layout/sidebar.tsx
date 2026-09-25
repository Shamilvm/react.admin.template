import * as React from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";
import { t } from "@/i18n";

type SidebarVariant = "rail" | "panel";

interface SidebarContextValue {
  variant: SidebarVariant;
  collapsed: boolean;
}

const SidebarContext = React.createContext<SidebarContextValue>({
  variant: "rail",
  collapsed: false,
});

export const useSidebarContext = () => React.useContext(SidebarContext);

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  variant?: SidebarVariant;
  collapsed?: boolean;
  width?: string;
  rounded?: "none" | "inner" | "float";
}

const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  (
    { variant = "rail", collapsed = false, width, rounded = "none", className, children, ...props },
    ref,
  ) => (
    <SidebarContext.Provider value={{ variant, collapsed }}>
      <nav
        ref={ref}
        data-sidebar=""
        aria-label={t("layout.sidebar.mainNavigation")}
        className={cn(
          "flex shrink-0 flex-col transition-[width] duration-200",
          collapsed ? "w-[60px]" : (width ?? "w-56"),
          variant === "rail"
            ? "bg-gradient-to-b from-sidebar-from to-sidebar-to text-sidebar-foreground"
            : "border-e bg-card text-card-foreground",
          rounded === "inner" && "overflow-hidden rounded-e-2xl",
          rounded === "float" && "m-2 overflow-hidden rounded-2xl border-0 shadow-card",
          className,
        )}
        {...props}
      >
        {children}
      </nav>
    </SidebarContext.Provider>
  ),
);
Sidebar.displayName = "Sidebar";

export interface SidebarBrandProps extends React.HTMLAttributes<HTMLDivElement> {
  logo: React.ReactNode;
  name?: string;
  caption?: string;
}

function SidebarBrand({ logo, name, caption, className, ...props }: SidebarBrandProps) {
  const { collapsed, variant } = useSidebarContext();
  return (
    <div
      className={cn(
        "flex h-14 shrink-0 items-center gap-2.5 px-3",
        variant === "panel" && "border-b",
        collapsed && "justify-center px-0",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold shadow-sm",
          variant === "rail" ? "bg-card text-primary" : "bg-primary text-primary-foreground",
        )}
      >
        {logo}
      </span>
      {!collapsed && name && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{name}</span>
          {caption && <span className="block truncate text-[11px] opacity-70">{caption}</span>}
        </span>
      )}
    </div>
  );
}

export interface SidebarSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

function SidebarSection({ label, className, children, ...props }: SidebarSectionProps) {
  const { collapsed, variant } = useSidebarContext();
  return (
    <div className={cn("space-y-0.5 pb-2", className)} {...props}>
      {label &&
        (collapsed ? (
          <div className={cn("mx-3 my-2 h-px", variant === "rail" ? "bg-white/15" : "bg-border")} />
        ) : (
          <p
            className={cn(
              "px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-widest",
              variant === "rail" ? "text-white/50" : "text-muted-foreground",
            )}
          >
            {label}
          </p>
        ))}
      {children}
    </div>
  );
}

export interface SidebarItemProps {
  icon?: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  to: string;
  end?: boolean;
  className?: string;
}

function sidebarItemClasses({
  variant,
  collapsed,
  active,
  className,
}: {
  variant: SidebarVariant;
  collapsed: boolean;
  active?: boolean;
  className?: string;
}) {
  return cn(
    "group relative mx-2 flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
    collapsed && "justify-center px-0",
    variant === "rail"
      ? active
        ? "bg-white/15 text-white"
        : "text-white/70 hover:bg-white/10 hover:text-white"
      : active
        ? "bg-accent font-semibold text-primary"
        : "text-muted-foreground hover:bg-muted hover:text-foreground",
    className,
  );
}

function SidebarItem({ icon, label, badge, to, end, className }: SidebarItemProps) {
  const { variant, collapsed } = useSidebarContext();

  const link = (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        sidebarItemClasses({ variant, collapsed, active: isActive, className })
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-y-1.5 -start-2 w-0.5 rounded-e-full bg-current"
            />
          )}
          {icon && <span className="shrink-0 [&_svg]:size-4">{icon}</span>}
          {!collapsed && <span className="truncate">{label}</span>}
          {!collapsed && badge && <span className="ms-auto">{badge}</span>}
        </>
      )}
    </NavLink>
  );

  if (!collapsed) return link;

  return (
    <Tooltip content={label} side="right" wrapperClassName="grid">
      {link}
    </Tooltip>
  );
}

function SidebarBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("scrollbar-slim flex flex-1 flex-col overflow-y-auto py-2", className)}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const { variant } = useSidebarContext();
  return (
    <div
      className={cn(
        "mt-auto flex flex-col border-t py-2",
        variant === "rail" ? "border-white/15" : "border-border",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarBrand,
  SidebarBody,
  SidebarSection,
  SidebarItem,
  SidebarFooter,
  sidebarItemClasses,
};
