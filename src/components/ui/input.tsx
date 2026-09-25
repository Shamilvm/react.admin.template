import * as React from "react";
import { cn } from "@/lib/utils";

export const controlBaseClasses =
  "flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm sm:text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export const controlInvalidClasses =
  "border-destructive focus-visible:ring-destructive";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, invalid, startIcon, endIcon, ...props }, ref) => {
    if (startIcon || endIcon) {
      return (
        <div className="relative flex items-center">
          {startIcon && (
            <span className="pointer-events-none absolute start-3 text-muted-foreground [&_svg]:size-4">
              {startIcon}
            </span>
          )}
          <input
            type={type}
            className={cn(
              controlBaseClasses,
              invalid && controlInvalidClasses,
              startIcon && "ps-9",
              endIcon && "pe-9",
              className,
            )}
            ref={ref}
            {...props}
          />
          {endIcon && (
            <span className="pointer-events-none absolute end-3 text-muted-foreground [&_svg]:size-4">
              {endIcon}
            </span>
          )}
        </div>
      );
    }
    return (
      <input
        type={type}
        className={cn(
          controlBaseClasses,
          invalid && controlInvalidClasses,
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
