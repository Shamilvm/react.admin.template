import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormSectionProps {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}

function FormSection({ title, description, className, children }: FormSectionProps) {
  return (
    <div className={cn("grid gap-6 md:grid-cols-[200px_1fr]", className)}>
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export interface FormActionsProps {
  className?: string;
  children: React.ReactNode;
  align?: "left" | "right" | "between";
}

function FormActions({ children, className, align = "right" }: FormActionsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-t pt-4",
        align === "right" && "justify-end",
        align === "left" && "justify-start",
        align === "between" && "justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
}

export { FormSection, FormActions };
