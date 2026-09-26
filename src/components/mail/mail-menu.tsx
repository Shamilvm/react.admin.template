import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export const IconButton = React.forwardRef<HTMLButtonElement, ButtonProps & { label: string }>(
  ({ label, className, children, ...props }, ref) => (
    <Button
      ref={ref}
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      className={cn("size-8 text-muted-foreground hover:text-foreground", className)}
      {...props}
    >
      {children}
    </Button>
  ),
);
IconButton.displayName = "IconButton";

export interface MenuButtonProps {
  label: string;
  icon?: React.ReactNode;
  trigger?: (props: {
    ref: React.RefObject<HTMLButtonElement>;
    open: boolean;
    toggle: () => void;
  }) => React.ReactNode;
  align?: "start" | "end";
  className?: string;
  panelClassName?: string;
  children: (close: () => void) => React.ReactNode;
  onOpenChange?: (open: boolean) => void;
}

export function MenuButton({
  label,
  icon,
  trigger,
  align = "start",
  className,
  panelClassName,
  children,
  onOpenChange,
}: MenuButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [open, setOpenState] = React.useState(false);
  const setOpen = React.useCallback(
    (value: boolean) => {
      setOpenState(value);
      onOpenChange?.(value);
    },
    [onOpenChange],
  );
  const close = React.useCallback(() => setOpen(false), [setOpen]);

  return (
    <>
      {trigger ? (
        trigger({ ref, open, toggle: () => setOpen(!open) })
      ) : (
        <IconButton
          ref={ref}
          label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(open && "bg-accent text-foreground", className)}
        >
          {icon}
        </IconButton>
      )}
      <Popover
        open={open}
        onOpenChange={setOpen}
        anchorRef={ref}
        align={align}
        aria-label={label}
        className={cn("min-w-[13rem]", panelClassName)}
      >
        {children(close)}
      </Popover>
    </>
  );
}
