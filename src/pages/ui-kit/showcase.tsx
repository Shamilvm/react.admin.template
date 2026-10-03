import * as React from "react";
import { Check, Code2, Copy, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/** Page frame shared by every UI kit page: header plus a section index on wide screens. */
export function ShowcasePage({
  title,
  description,
  sections,
  children,
}: {
  title: string;
  description: string;
  sections: { id: string; title: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="min-w-0 space-y-6">{children}</div>
        <nav aria-label={title} className="hidden 2xl:block">
          <ul className="sticky top-20 space-y-1 border-s ps-3 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block py-1 text-muted-foreground transition-colors hover:text-foreground">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

/** One demo block: title, description, live preview and an optional code tab. */
export function Showcase({
  id,
  title,
  description,
  code,
  children,
  className,
}: {
  id: string;
  title: string;
  description: string;
  code?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const t = useT();
  const { toast } = useToast();
  const [view, setView] = React.useState<"preview" | "code">("preview");
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* clipboard can be blocked; the toast still confirms the intent */
    }
    setCopied(true);
    toast({ title: t("uiKit.copied"), tone: "success" });
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card id={id} className="scroll-mt-20 overflow-hidden">
      <div className="flex flex-col gap-3 border-b px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div className="min-w-0">
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        </div>
        {code && (
          <div className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-muted p-1" role="tablist">
            {(["preview", "code"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors",
                  view === v && "bg-card text-foreground shadow-sm",
                )}
              >
                {v === "preview" ? <Eye className="size-3.5" /> : <Code2 className="size-3.5" />}
                {t(`uiKit.${v}`)}
              </button>
            ))}
          </div>
        )}
      </div>
      {view === "preview" || !code ? (
        <div className={cn("p-4 sm:p-6", className)}>{children}</div>
      ) : (
        <div className="relative bg-muted/40" dir="ltr">
          <button
            type="button"
            onClick={copy}
            aria-label={t("uiKit.copy")}
            className="absolute end-3 top-3 rounded-md border bg-card p-1.5 text-muted-foreground shadow-sm hover:text-foreground"
          >
            {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
          </button>
          <pre className="scrollbar-slim overflow-x-auto p-4 pe-12 text-xs leading-relaxed sm:p-6">
            <code className="font-mono">{code.trim()}</code>
          </pre>
        </div>
      )}
    </Card>
  );
}

/** Small caption above a row of demo items. */
export function DemoLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{children}</p>;
}

/** Monospace chip for API names (variant, size) that stay untranslated. */
export function ApiName({ children }: { children: React.ReactNode }) {
  return (
    <code dir="ltr" className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] normal-case tracking-normal text-muted-foreground">
      {children}
    </code>
  );
}
