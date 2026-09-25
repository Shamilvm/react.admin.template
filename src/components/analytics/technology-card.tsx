import * as React from "react";
import { Cpu } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/widget-card";
import { formatPercent } from "@/components/dashboard/format";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import type { WebAnalyticsData } from "@/lib/mock/web-analytics";

type Tab = "browsers" | "os";

export function TechnologyCard({
  browsers,
  operatingSystems,
}: {
  browsers: WebAnalyticsData["browsers"];
  operatingSystems: WebAnalyticsData["operatingSystems"];
}) {
  const t = useT();
  const [tab, setTab] = React.useState<Tab>("browsers");
  const items = tab === "browsers" ? browsers : operatingSystems;
  const label = (name: string) => (name === "other" ? t("analytics.tech.other") : name);

  return (
    <WidgetCard
      icon={<Cpu />}
      title={t("analytics.tech.title")}
      subtitle={t("analytics.tech.subtitle")}
      className="h-full"
    >
      <div role="tablist" className="mb-4 inline-flex w-full rounded-lg bg-muted p-1">
        {(["browsers", "os"] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              tab === key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(`analytics.tech.${key}`)}
          </button>
        ))}
      </div>

      <div className="mb-4 flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
        {items.map((d) => (
          <div
            key={d.name}
            className="h-full first:rounded-s-full last:rounded-e-full"
            style={{ width: `${d.share}%`, background: d.color }}
            title={label(d.name)}
          />
        ))}
      </div>

      <ul className="space-y-2.5">
        {items.map((d) => (
          <li key={d.name} className="flex items-center gap-3 text-sm">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: d.color }} />
            <span className="min-w-0 flex-1 truncate">{label(d.name)}</span>
            <span className="numeric font-semibold">{formatPercent(d.share, 1)}</span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
