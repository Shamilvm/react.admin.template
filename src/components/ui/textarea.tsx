import * as React from "react";
import { cn } from "@/lib/utils";
import { controlBaseClasses, controlInvalidClasses } from "./input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => (
    <textarea
      className={cn(
        controlBaseClasses,
        "min-h-[80px] resize-y",
        invalid && controlInvalidClasses,
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

export { Textarea };
