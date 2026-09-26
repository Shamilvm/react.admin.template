import { Image as ImageIcon, MessageCircle, MessagesSquare, Mic, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

export function NoConversationSelected({ onNewChat }: { onNewChat: () => void }) {
  const t = useT();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 bg-muted/30 p-8 text-center">
      <div className="relative size-40" aria-hidden="true">
        <div className="absolute inset-4 rounded-full bg-primary/10" />
        <div className="absolute inset-10 rounded-full bg-primary/15" />
        <div className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-raised">
          <MessagesSquare className="size-8" />
        </div>
        <div className="absolute end-1 top-5 flex size-10 items-center justify-center rounded-xl border bg-card text-info shadow-raised">
          <ImageIcon className="size-5" />
        </div>
        <div className="absolute bottom-6 start-0 flex size-9 items-center justify-center rounded-full border bg-card text-success shadow-raised">
          <Mic className="size-4" />
        </div>
        <div className="absolute bottom-2 end-6 rounded-full rounded-ee-sm bg-card px-2.5 py-1.5 shadow-raised">
          <span className="flex gap-1">
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:150ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:300ms]" />
          </span>
        </div>
      </div>
      <div className="max-w-sm space-y-1.5">
        <h2 className="text-lg font-semibold">{t("chat.empty.selectTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("chat.empty.selectDescription")}</p>
      </div>
      <Button onClick={onNewChat}>
        <SquarePen />
        {t("chat.empty.startChat")}
      </Button>
    </div>
  );
}

const SUGGESTIONS = ["hi", "howAreYou", "minute", "thanks"] as const;

export function EmptyThread({ name, onSuggestion }: { name: string; onSuggestion: (text: string) => void }) {
  const t = useT();
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="relative flex size-20 items-center justify-center rounded-full bg-card text-4xl shadow-raised" aria-hidden="true">
        <span>👋</span>
        <span className="absolute -end-1 -top-1 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
          <MessageCircle className="size-3.5" />
        </span>
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold">{t("chat.empty.threadTitle")}</h3>
        <p className="max-w-xs text-sm text-muted-foreground">{t("chat.empty.threadDescription", { name })}</p>
      </div>
      <div className="flex max-w-md flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((key) => {
          const text = t(`chat.empty.suggestions.${key}`);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSuggestion(text)}
              className="rounded-full border bg-card px-3.5 py-1.5 text-sm shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
