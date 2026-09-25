import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, CalendarDays, DollarSign, Download, Plus, ShoppingBag, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth.store";
import { useT, type TKey } from "@/i18n";
import { cn, formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import type { AnalyticsData } from "@/lib/mock/analytics";
import { formatDelta, greetingKey } from "./format";

interface WelcomeBannerProps {
  today: AnalyticsData["today"];
  onExport: () => void;
}

export function WelcomeBanner({ today, onExport }: WelcomeBannerProps) {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const firstName = (user?.name ?? "").split(" ")[0] || t("common.roles.admin");

  const stats = [
    { key: "todayRevenue", icon: <DollarSign />, value: formatCurrency(today.revenue), delta: today.revenueDelta },
    { key: "newOrders", icon: <ShoppingBag />, value: formatNumber(today.orders), delta: today.ordersDelta },
    { key: "visitors", icon: <Users />, value: formatNumber(today.visitors), delta: today.visitorsDelta },
  ] as const;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sidebar-from to-sidebar-to text-white shadow-card">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -end-16 -top-24 size-[22rem] text-white/10"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="98" stroke="currentColor" strokeWidth="2" />
        <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="2" />
        <circle cx="100" cy="100" r="42" stroke="currentColor" strokeWidth="2" />
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 start-1/3 size-56 rounded-full bg-white/10 blur-3xl" />

      <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0 max-w-xl">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
            <CalendarDays className="size-3.5" />
            {formatDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
            {t("dashboard.welcome.greeting", {
              greeting: t(`common.greetings.${greetingKey()}` as TKey),
              name: firstName,
            })}
            <span aria-hidden="true"> 👋</span>
          </h1>
          <p className="mt-1 text-sm text-white/75">{t("dashboard.welcome.subtitle")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/products/new">
              <Button size="sm" className="bg-white text-primary shadow-sm hover:bg-white/90">
                <Plus className="size-4" />
                {t("dashboard.welcome.addProduct")}
              </Button>
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={onExport}
              className="border border-white/25 text-white hover:bg-white/15 hover:text-white"
            >
              <Download className="size-4" />
              {t("dashboard.welcome.exportReport")}
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:w-[30rem] lg:shrink-0">
          {stats.map((s) => {
            const up = s.delta >= 0;
            return (
              <div key={s.key} className="min-w-0 rounded-xl bg-white/10 p-2.5 ring-1 ring-inset ring-white/15 backdrop-blur-sm sm:p-3.5">
                <dt className="flex min-w-0 items-center gap-1.5 text-[10px] font-medium sm:text-[11px] text-white/70 [&_svg]:size-3.5 [&_svg]:shrink-0">
                  {s.icon}
                  <span className="truncate">{t(`dashboard.welcome.${s.key}`)}</span>
                </dt>
                <dd className="numeric mt-1.5 truncate text-sm font-bold min-[400px]:text-base sm:text-lg">{s.value}</dd>
                <dd
                  className={cn(
                    "mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                    up ? "bg-emerald-400/20 text-emerald-100" : "bg-rose-400/25 text-rose-100",
                  )}
                  title={t("dashboard.welcome.vsYesterday")}
                >
                  {up ? <ArrowUpRight className="size-3" data-no-flip="" /> : <ArrowDownRight className="size-3" />}
                  <span dir="ltr">{formatDelta(s.delta)}</span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
