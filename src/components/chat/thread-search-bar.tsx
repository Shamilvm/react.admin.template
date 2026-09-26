import * as React from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/utils";

export interface ThreadSearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  current: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

export function ThreadSearchBar({ query, onQueryChange, current, total, onPrevious, onNext, onClose }: ThreadSearchBarProps) {
  const t = useT();
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="flex shrink-0 items-center gap-2 border-b bg-card/95 px-3 py-2 animate-fade-in">
      <div className="min-w-0 flex-1">
        <SearchInput
          ref={inputRef}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "Enter") {
              e.preventDefault();
              if (e.shiftKey) onNext();
              else onPrevious();
            }
          }}
          placeholder={t("chat.search.placeholder")}
          aria-label={t("chat.search.label")}
          className="h-8"
        />
      </div>
      {query.trim() && (
        <span className="numeric shrink-0 text-xs text-muted-foreground" aria-live="polite">
          {total > 0
            ? t("chat.search.count", { current: formatNumber(current), total: formatNumber(total) })
            : t("chat.search.noMatches")}
        </span>
      )}
      <div className="flex shrink-0 items-center">
        <Button variant="ghost" size="icon-sm" onClick={onPrevious} disabled={total === 0} aria-label={t("chat.search.previous")}>
          <ChevronUp />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onNext} disabled={total === 0} aria-label={t("chat.search.next")}>
          <ChevronDown />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("chat.search.close")}>
          <X />
        </Button>
      </div>
    </div>
  );
}
