import { useT } from "@/i18n";
import type { Conversation } from "@/lib/mock/chat";
import { UserAvatar } from "./chat-avatar";
import { typingLabel } from "./helpers";

export function TypingIndicator({ userIds, conversation }: { userIds: string[]; conversation: Conversation }) {
  const t = useT();
  const label = typingLabel(userIds, conversation, t);
  return (
    <div className="mt-3 flex items-end gap-2 px-3 animate-fade-in sm:px-5" role="status" aria-label={label ?? undefined}>
      {conversation.kind === "group" && <UserAvatar userId={userIds[0]} size="sm" presence={null} />}
      <div className="flex h-9 items-center gap-1 rounded-2xl rounded-ss-md bg-card px-4 shadow-sm">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2 animate-bounce rounded-full bg-muted-foreground/60"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: "1s" }}
          />
        ))}
      </div>
    </div>
  );
}
