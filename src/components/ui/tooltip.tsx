import * as React from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
  wrapperClassName?: string;
}

function Tooltip({ content, children, side = "top", className, wrapperClassName }: TooltipProps) {
  const [visible, setVisible] = React.useState(false);

  const positions = {
    top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
    bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
    left: "end-full top-1/2 me-2 -translate-y-1/2",
    right: "start-full top-1/2 ms-2 -translate-y-1/2",
  };

  return (
    <div
      className={cn("relative inline-flex", wrapperClassName)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && content && (
        <div
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-50 hidden max-w-xs whitespace-nowrap rounded-md bg-foreground px-2.5 py-1 text-xs text-background shadow-overlay animate-fade-in [@media(hover:hover)]:block",
            positions[side],
            className,
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}

export { Tooltip };
