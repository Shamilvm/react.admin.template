import * as React from "react";
import { Link } from "react-router-dom";
import {
  BookOpen, CreditCard, Database, LifeBuoy, Mail, MessageCircle, Palette, Plug, Rocket, Search, ShieldCheck,
  ThumbsDown, ThumbsUp,
} from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useT, type TKey } from "@/i18n";
import { cn } from "@/lib/utils";

type Category = "gettingStarted" | "account" | "billing" | "data" | "customization" | "integrations";

const CATEGORIES: { id: Category; icon: typeof Rocket; articles: number; tone: string }[] = [
  { id: "gettingStarted", icon: Rocket, articles: 12, tone: "bg-primary/10 text-primary" },
  { id: "account", icon: ShieldCheck, articles: 9, tone: "bg-info/10 text-info" },
  { id: "billing", icon: CreditCard, articles: 7, tone: "bg-success/10 text-success" },
  { id: "data", icon: Database, articles: 14, tone: "bg-warning/10 text-warning" },
  { id: "customization", icon: Palette, articles: 8, tone: "bg-pink-500/10 text-pink-600 dark:text-pink-400" },
  { id: "integrations", icon: Plug, articles: 11, tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
];

const FAQS: { id: string; category: Category }[] = [
  { id: "invite", category: "gettingStarted" },
  { id: "roles", category: "gettingStarted" },
  { id: "password", category: "account" },
  { id: "twoFactor", category: "account" },
  { id: "invoices", category: "billing" },
  { id: "trialEnd", category: "billing" },
  { id: "exportFiltered", category: "data" },
  { id: "hiddenColumns", category: "data" },
  { id: "darkMode", category: "customization" },
  { id: "api", category: "integrations" },
];

/** Popular chips jump straight to the matching FAQ. */
const POPULAR = { invite: "invite", export: "exportFiltered", theme: "darkMode", twoFactor: "twoFactor" } as const;

export default function HelpCenterPage() {
  const t = useT();
  const { toast } = useToast();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<Category | null>(null);
  const [focus, setFocus] = React.useState<string | null>(null);
  const faqRef = React.useRef<HTMLElement>(null);

  const q = query.trim().toLowerCase();
  const visible = FAQS.filter((f) => {
    if (category && f.category !== category) return false;
    if (!q) return true;
    return `${t(`pages.help.faqs.${f.id}.q` as TKey)} ${t(`pages.help.faqs.${f.id}.a` as TKey)}`.toLowerCase().includes(q);
  });

  const feedback = (
    <div className="mt-3 flex items-center gap-2 text-xs">
      <span>{t("pages.help.wasHelpful")}</span>
      {[ThumbsUp, ThumbsDown].map((Icon, i) => (
        <button
          key={i}
          type="button"
          onClick={() => toast({ title: t("pages.help.thanks"), tone: "success" })}
          className="rounded-md border p-1 hover:bg-accent"
          aria-label={i === 0 ? "👍" : "👎"}
        >
          <Icon className="size-3.5" />
        </button>
      ))}
    </div>
  );

  const pick = (c: Category | null) => {
    setCategory(c);
    faqRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sidebar-from to-sidebar-to px-5 py-12 text-center text-white sm:py-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-10 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:24px_24px]"
        />
        <div className="relative mx-auto max-w-2xl">
          <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <LifeBuoy className="size-6" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{t("pages.help.hero")}</h1>
          <p className="mt-2 text-sm text-white/75 sm:text-base">{t("pages.help.heroBody")}</p>
          <div className="relative mt-6">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && faqRef.current?.scrollIntoView({ behavior: "smooth" })}
              placeholder={t("pages.help.search")}
              aria-label={t("pages.help.search")}
              className="h-12 rounded-xl border-0 bg-card ps-12 text-base text-foreground shadow-overlay"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-white/70">{t("pages.help.popular")}</span>
            {(Object.keys(POPULAR) as (keyof typeof POPULAR)[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  const faq = FAQS.find((f) => f.id === POPULAR[k])!;
                  setQuery("");
                  setFocus(faq.id);
                  pick(faq.category);
                }}
                className="rounded-full bg-white/15 px-3 py-1 font-medium transition-colors hover:bg-white/25"
              >
                {t(`pages.help.popularTerms.${k}`)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => pick(c.id)}
            className={cn(
              "flex items-start gap-4 rounded-xl border bg-card p-5 text-start shadow-card transition-all hover:-translate-y-0.5 hover:shadow-overlay",
              category === c.id && "border-primary ring-1 ring-primary",
            )}
          >
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", c.tone)}>
              <c.icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{t(`pages.help.categories.${c.id}.title`)}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{t(`pages.help.categories.${c.id}.body`)}</span>
              <span className="mt-2 block text-xs font-medium text-primary">{t("pages.help.articles", { count: c.articles })}</span>
            </span>
          </button>
        ))}
      </section>

      <section ref={faqRef} className="grid scroll-mt-20 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{t("pages.help.faqTitle")}</h2>
            <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1">
              <Chip active={!category} onClick={() => setCategory(null)}>
                {t("pages.help.allTopics")}
              </Chip>
              {CATEGORIES.map((c) => (
                <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
                  {t(`pages.help.categories.${c.id}.title`)}
                </Chip>
              ))}
            </div>
          </div>
          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center">
              <Search className="mx-auto size-8 text-muted-foreground/50" />
              <p className="mt-3 font-medium">{t("pages.help.noResults", { query })}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("pages.help.noResultsHint")}</p>
            </div>
          ) : (
            <Accordion
              key={`${category}-${q}-${focus}`}
              defaultOpen={q ? visible.map((f) => f.id) : [focus && visible.some((f) => f.id === focus) ? focus : visible[0].id]}
              multiple={!!q}
              items={visible.map((f) => ({
                id: f.id,
                title: t(`pages.help.faqs.${f.id}.q` as TKey),
                content: (
                  <>
                    {t(`pages.help.faqs.${f.id}.a` as TKey)}
                    {feedback}
                  </>
                ),
              }))}
            />
          )}
        </div>

        <aside className="h-fit space-y-3 rounded-xl border bg-card p-5 shadow-card lg:sticky lg:top-20">
          <h2 className="font-semibold">{t("pages.help.contact.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("pages.help.contact.subtitle")}</p>
          {[
            { icon: MessageCircle, title: t("pages.help.contact.chat"), body: t("pages.help.contact.chatBody"), to: "/chat" },
            { icon: Mail, title: t("pages.help.contact.email"), body: t("pages.help.contact.emailBody"), to: "/mail" },
            { icon: BookOpen, title: t("pages.help.contact.docs"), body: t("pages.help.contact.docsBody"), to: "/fields" },
          ].map((c) => (
            <Link key={c.title} to={c.to} className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <c.icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{c.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{c.body}</span>
              </span>
            </Link>
          ))}
          <p className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            {t("pages.help.contact.status")}
          </p>
        </aside>
      </section>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}
