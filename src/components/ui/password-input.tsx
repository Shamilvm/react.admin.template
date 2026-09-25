import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "./input";

const PasswordInput = React.forwardRef<HTMLInputElement, Omit<InputProps, "type" | "endIcon">>(
  ({ ...props }, ref) => {
    const [show, setShow] = React.useState(false);
    return (
      <Input
        ref={ref}
        type={show ? "text" : "password"}
        endIcon={
          <button
            type="button"
            tabIndex={-1}
            className="pointer-events-auto cursor-pointer text-muted-foreground hover:text-foreground"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        }
        {...props}
      />
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
