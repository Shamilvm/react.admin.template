import * as React from "react";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { useT } from "@/i18n";

export interface PickerItem {
  id: string;
  title: string;
  subtitle?: string;
  avatar: React.ReactNode;
  trailing?: React.ReactNode;
}

export interface PickerModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  searchPlaceholder: string;
  sectionLabel: string;
  items: PickerItem[];
  onPick: (id: string) => void;
}

export function PickerModal({ open, onClose, title, description, searchPlaceholder, sectionLabel, items, onPick }: PickerModalProps) {
  const t = useT();
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    const id = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(id);
  }, [open]);

  const q = query.trim().toLowerCase();
  const filtered = q ? items.filter((i) => `${i.title} ${i.subtitle ?? ""}`.toLowerCase().includes(q)) : items;

  return (
    <Modal open={open} onClose={onClose} title={title} description={description} size="sm" className="sm:max-h-[80vh]">
      <div className="-mx-1 space-y-3">
        <SearchInput
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-9"
        />
        <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{sectionLabel}</p>
        {filtered.length === 0 ? (
          <EmptyState icon={<SearchX />} title={t("chat.picker.noResults", { query })} className="py-8" />
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onPick(item.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
                >
                  {item.avatar}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.title}</span>
                    {item.subtitle && <span className="block truncate text-xs text-muted-foreground">{item.subtitle}</span>}
                  </span>
                  {item.trailing}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
