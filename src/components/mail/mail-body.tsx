import * as React from "react";
import { Ellipsis } from "lucide-react";
import { useT } from "@/i18n";
import type { MailMessage } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { parseBody } from "./mail-utils";

const INLINE = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;

export function renderInline(text: string): React.ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("__") && part.endsWith("__")) return <u key={i}>{part.slice(2, -2)}</u>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      return (
        <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-2 hover:underline">
          {link[1]}
        </a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function MailText({ text, className }: { text: string; className?: string }) {
  return (
    <div dir="auto" className={cn("space-y-3 break-words text-sm leading-relaxed text-foreground/90", className)}>
      {parseBody(text).map((block, i) =>
        block.type === "p" ? (
          <p key={i} className="whitespace-pre-line">
            {renderInline(block.text)}
          </p>
        ) : (
          <ul key={i} className="list-disc space-y-1 ps-5 marker:text-muted-foreground">
            {block.items.map((item, j) => (
              <li key={j}>{renderInline(item)}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

export function MailBody({ message }: { message: MailMessage }) {
  const t = useT();
  const [showQuoted, setShowQuoted] = React.useState(false);

  return (
    <div className="space-y-4">
      <MailText text={message.body} />
      {message.signature && (
        <div dir="auto" className="whitespace-pre-line border-s-2 border-border ps-3 text-xs leading-relaxed text-muted-foreground">
          {message.signature}
        </div>
      )}
      {message.quoted && (
        <div>
          <button
            type="button"
            onClick={() => setShowQuoted((v) => !v)}
            aria-expanded={showQuoted}
            aria-label={showQuoted ? t("mail.reader.hideQuoted") : t("mail.reader.showQuoted")}
            title={showQuoted ? t("mail.reader.hideQuoted") : t("mail.reader.showQuoted")}
            className="flex h-4 items-center rounded-sm bg-muted px-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Ellipsis className="size-4" />
          </button>
          {showQuoted && (
            <blockquote dir="auto" className="mt-3 whitespace-pre-line border-s-2 border-primary/30 ps-3 text-xs leading-relaxed text-muted-foreground">
              {message.quoted.replace(/^> /gm, "")}
            </blockquote>
          )}
        </div>
      )}
    </div>
  );
}
