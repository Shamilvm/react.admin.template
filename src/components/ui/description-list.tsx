import * as React from "react";
import { cn } from "@/lib/utils";

export interface DescriptionItem {
  term: string;
  detail: React.ReactNode;
}

export interface DescriptionListProps {
  items: DescriptionItem[];
  columns?: 1 | 2;
  className?: string;
}

function DescriptionList({ items, columns = 1, className }: DescriptionListProps) {
  return (
    <dl
      className={cn(
        "grid gap-3",
        columns === 2 && "sm:grid-cols-2",
        className,
      )}
    >
      {items.map((item, i) => (
        <div key={i} className="space-y-0.5">
          <dt className="text-xs font-medium text-muted-foreground">{item.term}</dt>
          <dd className="text-sm">{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export { DescriptionList };
