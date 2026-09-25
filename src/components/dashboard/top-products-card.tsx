import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import { cn, formatCurrency } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatDelta } from "./format";
import { WidgetCard } from "./widget-card";

const TILE_COLORS = [
  "from-emerald-500 to-teal-500",
  "from-sky-500 to-indigo-500",
  "from-amber-500 to-orange-500",
  "from-fuchsia-500 to-pink-500",
  "from-violet-500 to-purple-500",
];

export function TopProductsCard({ data }: { data: AnalyticsData["topProducts"] }) {
  const t = useT();
  const max = Math.max(...data.map((p) => p.revenue));

  return (
    <WidgetCard
      icon={<Trophy />}
      title={t("dashboard.topProducts.title")}
      subtitle={t("dashboard.topProducts.subtitle")}
      action={
        <Link to="/products">
          <Button variant="ghost" size="sm" className="h-8">
            {t("common.actions.viewAll")}
          </Button>
        </Link>
      }
      className="h-full"
    >
      <ol className="space-y-3.5">
        {data.map((p, i) => (
          <li key={p.id}>
            <Link to={`/products/${p.id}`} className="group flex items-center gap-3">
              <span
                className={cn(
                  "relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm font-bold text-white shadow-sm",
                  TILE_COLORS[i % TILE_COLORS.length],
                )}
              >
                {p.name.charAt(0)}
                <span className="absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-card text-[9px] font-bold text-foreground ring-1 ring-border">
                  {i + 1}
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium group-hover:text-primary">{p.name}</p>
                  <p className="numeric shrink-0 text-sm font-semibold">{formatCurrency(p.revenue)}</p>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span className="truncate">{t("dashboard.topProducts.sold", { count: p.sold })}</span>
                  <span dir="ltr" className={cn("font-medium", p.trend >= 0 ? "text-success" : "text-destructive")}>
                    {formatDelta(p.trend)}
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${(p.revenue / max) * 100}%` }} />
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </WidgetCard>
  );
}
