import { Check, CheckCheck, Clock3 } from "lucide-react";
import { useT } from "@/i18n";
import type { MessageStatus } from "@/lib/mock/chat";
import { cn } from "@/lib/utils";

export function StatusTicks({
  status,
  variant = "muted",
  className,
}: {
  status: MessageStatus;
  variant?: "muted" | "bubble";
  className?: string;
}) {
  const t = useT();
  const Icon = status === "sending" ? Clock3 : status === "sent" ? Check : CheckCheck;
  return (
    <Icon
      role="img"
      aria-label={t(`chat.message.status.${status}`)}
      className={cn(
        "size-3.5 shrink-0",
        status === "read" && (variant === "bubble" ? "text-sky-300 dark:text-sky-200" : "text-info"),
        status !== "read" && variant === "bubble" && "opacity-75",
        className,
      )}
    />
  );
}
