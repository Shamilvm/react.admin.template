import * as React from "react";
import { Apple, Hand, Heart, Leaf, Lightbulb, Smile, Trophy, type LucideIcon } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store/chat.store";
import { EMOJI_CATEGORIES, type EmojiCategory } from "./emoji-data";

const CATEGORY_ICONS: Record<EmojiCategory, LucideIcon> = {
  smileys: Smile,
  people: Hand,
  nature: Leaf,
  food: Apple,
  activities: Trophy,
  objects: Lightbulb,
  symbols: Heart,
};

const CATEGORIES = Object.keys(EMOJI_CATEGORIES) as EmojiCategory[];

function EmojiGrid({ emojis, onSelect }: { emojis: string[]; onSelect: (emoji: string) => void }) {
  const t = useT();
  return (
    <div className="grid grid-cols-8 gap-0.5">
      {emojis.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onSelect(emoji)}
          aria-label={t("chat.emoji.insert", { emoji })}
          className="flex aspect-square items-center justify-center rounded-md text-xl transition-transform hover:scale-110 hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

export function EmojiPicker({ onSelect }: { onSelect: (emoji: string) => void }) {
  const t = useT();
  const recent = useChatStore((s) => s.recentEmoji);
  const [category, setCategory] = React.useState<EmojiCategory>("smileys");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const select = (c: EmojiCategory) => {
    setCategory(c);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  return (
    <div className="w-[min(20rem,calc(100vw-2rem))]">
      <div role="tablist" aria-label={t("chat.emoji.label")} className="flex items-center justify-between gap-0.5 border-b px-1 pb-1">
        {CATEGORIES.map((c) => {
          const Icon = CATEGORY_ICONS[c];
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              aria-label={t(`chat.emoji.categories.${c}`)}
              title={t(`chat.emoji.categories.${c}`)}
              onClick={() => select(c)}
              className={cn(
                "flex size-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                category === c ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
            </button>
          );
        })}
      </div>
      <div ref={scrollRef} className="scrollbar-slim h-64 overflow-y-auto p-1.5">
        {recent.length > 0 && (
          <>
            <p className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{t("chat.emoji.recent")}</p>
            <EmojiGrid emojis={recent.slice(0, 8)} onSelect={onSelect} />
          </>
        )}
        <p className="px-1 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t(`chat.emoji.categories.${category}`)}
        </p>
        <EmojiGrid emojis={EMOJI_CATEGORIES[category]} onSelect={onSelect} />
      </div>
    </div>
  );
}
