import * as React from "react";
import { cn } from "@/lib/utils";

export interface StatGridProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

function StatGrid({ children, columns = 4, className }: StatGridProps) {
  const cols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <div className={cn("mb-6 grid grid-cols-1 gap-4", cols, className)}>
      {children}
    </div>
  );
}

export interface DashboardGridProps {
  children: React.ReactNode;
  columns?: 2 | 3;
  className?: string;
}

function DashboardGrid({ children, columns = 3, className }: DashboardGridProps) {
  return (
    <div
      className={cn(
        "mb-6 grid grid-cols-1 gap-4",
        columns === 3 && "lg:grid-cols-3",
        columns === 2 && "lg:grid-cols-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface DashboardTileProps {
  children: React.ReactNode;
  span?: 1 | 2 | 3;
  className?: string;
}

function DashboardTile({ children, span = 1, className }: DashboardTileProps) {
  return (
    <div
      className={cn(
        span === 2 && "lg:col-span-2",
        span === 3 && "lg:col-span-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export { StatGrid, DashboardGrid, DashboardTile };
