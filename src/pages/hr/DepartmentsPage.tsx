import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Building2, MapPin, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { useDepartments, useEmployees } from "@/hooks/use-hr";
import { useT } from "@/i18n";
import { employeeById } from "@/lib/mock/hr";
import { cn, formatCompact, formatCurrency, formatNumber } from "@/lib/utils";
import { SummaryTile } from "../finance/summary-tile";
import { departmentAccent } from "./hr-labels";

export default function DepartmentsPage() {
  const t = useT();
  const { data: departments, isLoading } = useDepartments();
  const { data: employees = [] } = useEmployees();
  const active = employees.filter((e) => e.status !== "terminated");

  if (isLoading || !departments) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-1/2" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const totalBudget = departments.reduce((s, d) => s + d.budget, 0);
  const totalOpen = departments.reduce((s, d) => s + d.openRoles, 0);

  return (
    <div className="space-y-6">
      <PageHeader title={t("hr.departments.title")} description={t("hr.departments.description")} />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <SummaryTile
          label={t("hr.departments.summary.departments")}
          value={formatNumber(departments.length)}
          caption={t("hr.departments.summary.locations", { count: new Set(departments.map((d) => d.location)).size })}
          icon={<Building2 />}
          className="bg-primary/10 text-primary"
        />
        <SummaryTile
          label={t("hr.departments.summary.employees")}
          value={formatNumber(active.length)}
          caption={t("hr.departments.members", { count: active.length })}
          icon={<Users />}
          className="bg-info/10 text-info"
        />
        <SummaryTile
          label={t("hr.departments.summary.openRoles")}
          value={formatNumber(totalOpen)}
          caption={t("hr.recruitment.title")}
          icon={<BriefcaseBusiness />}
          className="bg-warning/10 text-warning"
        />
        <SummaryTile
          label={t("hr.departments.summary.budget")}
          value={formatCurrency(totalBudget)}
          caption={t("hr.departments.budget")}
          icon={<Wallet />}
          className="bg-success/10 text-success"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {departments.map((d) => {
          const head = employeeById(d.headId);
          const members = active.filter((e) => e.departmentId === d.id);
          const share = members.length / active.length;
          return (
            <section key={d.id} className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-card">
              <div className="flex items-start gap-3 p-4 sm:p-5">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg text-white", departmentAccent[d.id])}>
                  <Building2 className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{d.name}</h3>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{d.description}</p>
                </div>
              </div>

              {head && (
                <Link
                  to={`/hr/employees/${head.id}`}
                  className="mx-4 flex items-center gap-3 rounded-lg bg-muted/40 p-2.5 hover:bg-accent sm:mx-5"
                >
                  <Avatar name={head.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{head.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{t("hr.departments.head")}</p>
                  </div>
                </Link>
              )}

              <dl className="grid grid-cols-3 gap-2 p-4 text-center sm:p-5">
                <div>
                  <dt className="text-[11px] text-muted-foreground">{t("hr.departments.headcount")}</dt>
                  <dd className="numeric text-lg font-bold">{formatNumber(members.length)}</dd>
                </div>
                <div className="border-x">
                  <dt className="text-[11px] text-muted-foreground">{t("hr.departments.openRoles")}</dt>
                  <dd className={cn("numeric text-lg font-bold", d.openRoles > 0 && "text-warning")}>{formatNumber(d.openRoles)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted-foreground">{t("hr.departments.budget")}</dt>
                  <dd className="numeric text-lg font-bold">{formatCompact(d.budget)}</dd>
                </div>
              </dl>

              <div className="px-4 sm:px-5">
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className={cn("h-full rounded-full", departmentAccent[d.id])} style={{ width: `${share * 100}%` }} />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {formatNumber(share, { style: "percent", maximumFractionDigits: 0 })} · {t("hr.departments.members", { count: members.length })}
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 border-t px-4 py-3 sm:px-5">
                <div className="flex -space-x-2 rtl:space-x-reverse">
                  {members.slice(0, 5).map((m) => (
                    <Avatar key={m.id} name={m.name} size="xs" className="ring-2 ring-card" />
                  ))}
                  {members.length > 5 && (
                    <span className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-medium ring-2 ring-card">
                      +{members.length - 5}
                    </span>
                  )}
                </div>
                <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
                  <MapPin className="size-3.5" /> {d.location}
                </span>
                <Link
                  to={`/hr/employees?department=${d.id}`}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  {t("hr.departments.viewEmployees")} <ArrowRight />
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
