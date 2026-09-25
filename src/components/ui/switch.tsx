import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  id?: string;
  className?: string;
}

function Switch({
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  label,
  description,
  id,
  className,
}: SwitchProps) {
  const [internal, setInternal] = React.useState(defaultChecked ?? false);
  const isChecked = checked ?? internal;
  const generatedId = React.useId();
  const switchId = id ?? generatedId;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInternal(e.target.checked);
    onCheckedChange?.(e.target.checked);
  }

  return (
    <div className={cn("flex items-start gap-3", className)}>
      <label
        htmlFor={switchId}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          isChecked ? "bg-primary" : "bg-input",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <input
          id={switchId}
          type="checkbox"
          className="sr-only"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
        />
        <span
          className={cn(
            "pointer-events-none block size-4 rounded-full bg-white shadow-lg ring-0 transition-transform",
            isChecked ? "translate-x-4 rtl:-translate-x-4" : "translate-x-0",
          )}
        />
      </label>
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label htmlFor={switchId} className="block cursor-pointer text-sm font-medium leading-none">
              {label}
            </label>
          )}
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}

export { Switch };
