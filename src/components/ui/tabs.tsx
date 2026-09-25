import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
  variant?: "default" | "pills";
}

function Tabs({ tabs, active, onChange, className, variant = "default" }: TabsProps) {
  return (
    <div
      className={cn(
        "scrollbar-none flex max-w-full overflow-x-auto",
        variant === "default" && "gap-1 border-b",
        variant === "pills" && "gap-1 rounded-lg bg-muted p-1",
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          disabled={tab.disabled}
          onClick={() => onChange(tab.id)}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
            variant === "default" && [
              "-mb-px border-b-2 px-3 py-2",
              active === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            ],
            variant === "pills" && [
              "rounded-md px-3 py-1.5",
              active === tab.id
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            ],
          )}
        >
          {tab.icon && <span className="[&_svg]:size-4">{tab.icon}</span>}
          {tab.label}
          {tab.badge && <span className="ms-auto">{tab.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export { Tabs };
