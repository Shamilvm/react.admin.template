import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  onClear?: () => void;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, ...props }, ref) => (
    <Input
      ref={ref}
      type="search"
      startIcon={<Search />}
      className={cn("h-8 text-sm", className)}
      {...props}
    />
  ),
);
SearchInput.displayName = "SearchInput";

export { SearchInput };
