import * as React from "react";
import { ChevronRight, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center", className)}>
      <ol className="flex items-center gap-1.5">
        <li>
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <Home className="size-3.5" />
          </Link>
        </li>
        {items.map((item, i) => (
          <React.Fragment key={i}>
            <li aria-hidden="true">
              <ChevronRight className="size-3 text-muted-foreground/50" />
            </li>
            <li>
              {item.href && i < items.length - 1 ? (
                <Link
                  to={item.href}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-xs font-medium text-foreground" aria-current={i === items.length - 1 ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}

export { Breadcrumb };
