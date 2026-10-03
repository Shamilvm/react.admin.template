import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Check, Minus, Rocket, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { SegmentedControl } from "@/components/fields";
import { useT, type TKey } from "@/i18n";
import { cn, formatCurrency } from "@/lib/utils";

type Billing = "monthly" | "yearly";
type PlanId = "starter" | "pro" | "enterprise";

const PLANS: { id: PlanId; monthly: number | null; icon: typeof Rocket; previous?: PlanId }[] = [
  { id: "starter", monthly: 19, icon: Rocket },
  { id: "pro", monthly: 49, icon: Sparkles, previous: "starter" },
  { id: "enterprise", monthly: null, icon: Building2, previous: "pro" },
];

const FEATURE_KEYS = ["a", "b", "c", "d"] as const;

/** `true` = included, `false` = not included, string = translation key under compare.values or a literal. */
type Cell = boolean | { key: TKey } | string;
const COMPARE: { section: TKey; rows: { label: TKey; values: [Cell, Cell, Cell] }[] }[] = [
  {
    section: "pages.pricing.compare.sections.core",
    rows: [
      { label: "pages.pricing.compare.rows.users", values: ["5", "50", { key: "pages.pricing.compare.values.unlimited" }] },
      { label: "pages.pricing.compare.rows.storage", values: ["10 GB", "100 GB", "1 TB"] },
      { label: "pages.pricing.compare.rows.analytics", values: [false, true, true] },
      { label: "pages.pricing.compare.rows.api", values: [false, true, true] },
    ],
  },
  {
    section: "pages.pricing.compare.sections.modules",
    rows: [
      { label: "pages.pricing.compare.rows.finance", values: [false, true, true] },
      { label: "pages.pricing.compare.rows.hr", values: [false, true, true] },
      { label: "pages.pricing.compare.rows.recruitment", values: [false, false, true] },
    ],
  },
  {
    section: "pages.pricing.compare.sections.security",
    rows: [
      { label: "pages.pricing.compare.rows.sso", values: [false, false, true] },
      { label: "pages.pricing.compare.rows.audit", values: [false, true, true] },
      {
        label: "pages.pricing.compare.rows.support",
        values: [
          { key: "pages.pricing.compare.values.email" },
          { key: "pages.pricing.compare.values.priority" },
          { key: "pages.pricing.compare.values.dedicated" },
        ],
      },
    ],
  },
];

const LOGOS = ["Northwind", "Globex", "Initech", "Umbrella", "Stark", "Acme"];

export default function PricingPage() {
  const t = useT();
  const navigate = useNavigate();
  const [billing, setBilling] = React.useState<Billing>("yearly");

  const renderCell = (cell: Cell) => {
    if (cell === true) return <Check className="mx-auto size-4 text-success" aria-label="✓" />;
    if (cell === false) return <Minus className="mx-auto size-4 text-muted-foreground/40" aria-label="—" />;
    return <span className="text-sm">{typeof cell === "string" ? cell : t(cell.key)}</span>;
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("pages.pricing.title")}</h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground sm:text-base">{t("pages.pricing.description")}</p>
        <div className="mt-5 flex items-center gap-3">
          <SegmentedControl
            aria-label={t("pages.pricing.title")}
            value={billing}
            onChange={(v) => setBilling(v as Billing)}
            options={[
              { value: "monthly", label: t("pages.pricing.monthly") },
              { value: "yearly", label: t("pages.pricing.yearly") },
            ]}
            className="w-auto"
          />
          <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">{t("pages.pricing.save")}</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
        {PLANS.map((plan) => {
          const popular = plan.id === "pro";
          const price = plan.monthly === null ? null : billing === "yearly" ? Math.round(plan.monthly * 0.8) : plan.monthly;
          const Icon = plan.icon;
          return (
            <section
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-card p-6 shadow-card",
                popular && "border-primary shadow-overlay ring-1 ring-primary lg:-my-3 lg:py-9",
              )}
            >
              {popular && (
                <span className="absolute -top-3 start-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground rtl:translate-x-1/2">
                  {t("pages.pricing.popular")}
                </span>
              )}
              <div className="flex items-center gap-3">
                <span className={cn("flex size-10 items-center justify-center rounded-xl", popular ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")}>
                  <Icon className="size-5" />
                </span>
                <h2 className="text-lg font-bold">{t(`pages.pricing.plans.${plan.id}.name`)}</h2>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{t(`pages.pricing.plans.${plan.id}.description`)}</p>

              <div className="mt-6 flex items-baseline gap-1">
                {price === null ? (
                  <span className="text-4xl font-bold tracking-tight">{t("pages.pricing.custom")}</span>
                ) : (
                  <>
                    <span className="numeric text-4xl font-bold tracking-tight">{formatCurrency(price)}</span>
                    <span className="text-sm text-muted-foreground">{t("pages.pricing.perMonth")}</span>
                  </>
                )}
              </div>
              <p className="mt-1 h-4 text-xs text-muted-foreground">
                {price !== null &&
                  (billing === "yearly"
                    ? t("pages.pricing.billedYearly", { amount: formatCurrency(price * 12) })
                    : t("pages.pricing.billedMonthly"))}
              </p>

              <Button
                className="mt-6 w-full"
                variant={popular ? "default" : "outline"}
                onClick={() => navigate(plan.id === "enterprise" ? "/help" : "/settings/billing")}
              >
                {plan.id === "enterprise" ? t("pages.pricing.contact") : popular ? t("pages.pricing.manage") : t("pages.pricing.trial")}
              </Button>
              {popular && <p className="mt-2 text-center text-xs font-medium text-primary">{t("pages.pricing.current")}</p>}

              <div className="mt-6 border-t pt-6">
                {plan.previous && (
                  <p className="mb-3 text-xs font-medium text-muted-foreground">
                    {t("pages.pricing.includes", { plan: t(`pages.pricing.plans.${plan.previous}.name`) })}
                  </p>
                )}
                <ul className="space-y-3 text-sm">
                  {FEATURE_KEYS.map((k) => (
                    <li key={k} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {t(`pages.pricing.plans.${plan.id}.features.${k}`)}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>

      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("pages.pricing.trusted")}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {LOGOS.map((l) => (
            <span key={l} className="text-lg font-bold tracking-tight text-muted-foreground/50">
              {l}
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl overflow-hidden rounded-2xl border bg-card shadow-card">
        <div className="border-b p-5">
          <h2 className="text-base font-semibold">{t("pages.pricing.compare.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("pages.pricing.compare.subtitle")}</p>
        </div>
        <div className="scrollbar-slim overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className="px-5 py-3 text-start font-medium text-muted-foreground">{t("pages.pricing.compare.feature")}</th>
                {PLANS.map((p) => (
                  <th key={p.id} className={cn("w-32 px-3 py-3 text-center font-semibold", p.id === "pro" && "bg-primary/5 text-primary")}>
                    {t(`pages.pricing.plans.${p.id}.name`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((group) => (
                <React.Fragment key={group.section}>
                  <tr>
                    <td colSpan={4} className="px-5 pb-2 pt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t(group.section)}
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-b border-border/60 last:border-0">
                      <td className="px-5 py-3">{t(row.label)}</td>
                      {row.values.map((v, i) => (
                        <td key={i} className={cn("px-3 py-3 text-center", i === 1 && "bg-primary/5")}>
                          {renderCell(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-3xl">
        <h2 className="mb-4 text-center text-lg font-semibold">{t("pages.pricing.faq.title")}</h2>
        <Accordion
          defaultOpen={["switch"]}
          items={(["switch", "trial", "payment", "nonprofit"] as const).map((k) => ({
            id: k,
            title: t(`pages.pricing.faq.items.${k}.q`),
            content: t(`pages.pricing.faq.items.${k}.a`),
          }))}
        />
      </section>
    </div>
  );
}
