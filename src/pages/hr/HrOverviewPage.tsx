import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness, Cake, Check, Clock, Gift, Plane, PlaneTakeoff, Plus, TrendingDown, TrendingUp, UserCheck,
  UserPlus, Users, X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { TrendChart } from "@/components/charts/trend-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { BreakdownList } from "@/components/charts/breakdown-list";
import { WidgetCard, deltaDirection, formatDelta, monthLabel } from "@/components/dashboard";
import { useHrOverview, useUpdateLeaveStatus } from "@/hooks/use-hr";
import { useT } from "@/i18n";
import { employeeById, type HrOverview } from "@/lib/mock/hr";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import {
  attendanceHsl, attendanceLabel, departmentAccent, departmentName, employmentTypeLabel, jobStatusLabel, jobTone,
  leaveColor, leaveTypeLabel, localDate,
} from "./hr-labels";
import { StatusBadge } from "@/components/ui/status-badge";

function OverviewSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-6" aria-busy="true">
      <Skeleton className="h-12 w-1/2" />
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <Skeleton className="h-96 rounded-xl xl:col-span-2" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  );
}

const pct = (v: number) => formatNumber(v / 100, { style: "percent", maximumFractionDigits: 1 });

export default function HrOverviewPage() {
  const t = useT();
  const navigate = useNavigate();
  const { data, isLoading } = useHrOverview();

  if (isLoading || !data) return <OverviewSkeleton />;

  const { kpis } = data;
  const caption = t("common.time.vsLastMonth");

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={t("hr.overview.title")}
        description={t("hr.overview.description")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate("/hr/leave?request=1")}>
              <Plane /> {t("hr.overview.requestLeave")}
            </Button>
            <Button size="sm" onClick={() => navigate("/hr/recruitment?post=1")}>
              <Plus /> {t("hr.overview.postJob")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          tone="primary"
          label={t("hr.overview.kpis.headcount")}
          value={formatNumber(kpis.headcount.value)}
          icon={<Users />}
          delta={{ value: formatDelta(kpis.headcount.delta), direction: deltaDirection(kpis.headcount.delta) }}
          caption={caption}
          trend={kpis.headcount.trend}
        />
        <StatCard
          tone="info"
          label={t("hr.overview.kpis.newHires")}
          value={formatNumber(kpis.newHires.value)}
          icon={<UserPlus />}
          delta={{ value: formatDelta(kpis.newHires.delta), direction: deltaDirection(kpis.newHires.delta) }}
          caption={caption}
          trend={kpis.newHires.trend}
        />
        <StatCard
          tone="warning"
          label={t("hr.overview.kpis.turnover")}
          value={pct(kpis.turnover.value)}
          icon={<TrendingDown />}
          delta={{
            value: formatDelta(kpis.turnover.delta),
            direction: deltaDirection(kpis.turnover.delta),
            favorable: kpis.turnover.delta <= 0,
          }}
          caption={caption}
          trend={kpis.turnover.trend}
        />
        <StatCard
          tone="success"
          label={t("hr.overview.kpis.attendance")}
          value={pct(kpis.attendance.value)}
          icon={<UserCheck />}
          delta={{ value: formatDelta(kpis.attendance.delta), direction: deltaDirection(kpis.attendance.delta) }}
          caption={caption}
          trend={kpis.attendance.trend}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <GrowthCard data={data.headcountTrend} />
        <TodayCard today={data.today} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <ApprovalsCard requests={data.pendingLeave} />
        <OutTodayCard out={data.outToday} />
        <div className="md:col-span-2 xl:col-span-1">
          <CelebrationsCard items={data.celebrations} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        <DepartmentsCard data={data.byDepartment} byType={data.byType} />
        <div className="md:col-span-1 xl:col-span-2">
          <HiringCard jobs={data.openJobs} />
        </div>
      </div>
    </div>
  );
}

function GrowthCard({ data }: { data: HrOverview["headcountTrend"] }) {
  const t = useT();
  const hires = data.reduce((s, d) => s + d.hires, 0);
  const exits = data.reduce((s, d) => s + d.exits, 0);
  const first = data[0].headcount - data[0].hires + data[0].exits;
  const last = data[data.length - 1].headcount;

  return (
    <WidgetCard
      className="xl:col-span-2"
      icon={<TrendingUp />}
      title={t("hr.overview.growth.title")}
      subtitle={t("hr.overview.growth.subtitle")}
    >
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[
          { label: t("hr.overview.growth.headcount"), value: `${formatNumber(first)} → ${formatNumber(last)}`, color: "text-primary" },
          { label: t("hr.overview.growth.hires"), value: `+${formatNumber(hires)}`, color: "text-success" },
          { label: t("hr.overview.growth.exits"), value: `−${formatNumber(exits)}`, color: "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="min-w-0 rounded-lg border bg-muted/30 p-3">
            <p className="truncate text-xs text-muted-foreground">{s.label}</p>
            <p dir="ltr" className={cn("numeric mt-1 truncate text-base font-bold sm:text-lg rtl:text-end", s.color)}>
              {s.value}
            </p>
          </div>
        ))}
      </div>
      <div className="h-64">
        <TrendChart
          data={data.map((d) => ({ ...d, label: monthLabel(d.month) }))}
          xKey="label"
          series={[{ key: "headcount", label: t("hr.overview.growth.headcount") }]}
          valueFormatter={(v) => formatNumber(v)}
        />
      </div>
    </WidgetCard>
  );
}

function TodayCard({ today }: { today: HrOverview["today"] }) {
  const t = useT();
  const keys = Object.keys(attendanceHsl) as (keyof typeof attendanceHsl)[];
  const total = keys.reduce((s, k) => s + today[k], 0);
  const slices = keys.map((k) => ({ label: attendanceLabel(k), value: today[k], color: attendanceHsl[k] }));

  return (
    <WidgetCard
      icon={<Clock />}
      title={t("hr.overview.today.title")}
      subtitle={t("hr.overview.today.subtitle")}
      action={
        <Link to="/hr/attendance" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          {t("common.actions.viewAll")}
        </Link>
      }
    >
      <div className="h-52">
        <DonutChart
          data={slices}
          centerValue={formatNumber(total)}
          centerLabel={t("hr.overview.today.total")}
          valueFormatter={(v) => formatNumber(v)}
        />
      </div>
      <ul className="mt-4 space-y-2">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="flex items-baseline gap-2">
              <span className="numeric font-semibold">{formatNumber(s.value)}</span>
              <span className="numeric w-10 text-end text-xs text-muted-foreground">
                {formatNumber(total ? s.value / total : 0, { style: "percent" })}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

function ApprovalsCard({ requests }: { requests: HrOverview["pendingLeave"] }) {
  const t = useT();
  const { toast } = useToast();
  const update = useUpdateLeaveStatus();

  const decide = async (id: string, status: "approved" | "rejected") => {
    await update.mutateAsync({ ids: [id], status });
    toast({
      title: t("hr.leave.toast.updatedTitle"),
      description: t("hr.leave.toast.updatedBody", { count: 1, status: t(`hr.leaveStatus.${status}`).toLowerCase() }),
      tone: status === "approved" ? "success" : "info",
    });
  };

  return (
    <WidgetCard
      icon={<Plane />}
      title={t("hr.overview.approvals.title")}
      subtitle={t("hr.overview.approvals.subtitle", { count: requests.length })}
      action={
        <Link to="/hr/leave" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          {t("common.actions.viewAll")}
        </Link>
      }
    >
      {requests.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("hr.overview.approvals.empty")}</p>
      ) : (
        <ul className="space-y-3">
          {requests.slice(0, 5).map((r) => {
            const emp = employeeById(r.employeeId);
            return (
              <li key={r.id} className="flex items-center gap-3">
                <Avatar name={emp?.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{emp?.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {leaveTypeLabel(r.type)} ·{" "}
                    {t("hr.overview.approvals.range", {
                      start: formatDate(localDate(r.start), { month: "short", day: "numeric" }),
                      end: formatDate(localDate(r.end), { month: "short", day: "numeric" }),
                      days: t("hr.overview.approvals.days", { count: r.days }),
                    })}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    size="icon-sm"
                    variant="outline"
                    className="text-destructive"
                    aria-label={t("hr.leave.reject")}
                    disabled={update.isPending}
                    onClick={() => decide(r.id, "rejected")}
                  >
                    <X />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="success"
                    aria-label={t("hr.leave.approve")}
                    disabled={update.isPending}
                    onClick={() => decide(r.id, "approved")}
                  >
                    <Check />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}

function OutTodayCard({ out }: { out: HrOverview["outToday"] }) {
  const t = useT();
  return (
    <WidgetCard icon={<PlaneTakeoff />} title={t("hr.overview.out.title")} subtitle={t("hr.overview.out.subtitle")}>
      {out.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("hr.overview.out.empty")}</p>
      ) : (
        <ul className="space-y-3">
          {out.map((o) => {
            const emp = employeeById(o.employeeId);
            return (
              <li key={o.employeeId} className="flex items-center gap-3">
                <Avatar name={emp?.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link to={`/hr/employees/${o.employeeId}`} className="block truncate text-sm font-medium hover:underline">
                    {emp?.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {t("hr.overview.out.until", { date: formatDate(localDate(o.until), { month: "short", day: "numeric" }) })}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs">
                  <span className={cn("size-1.5 rounded-full", leaveColor[o.type])} />
                  {leaveTypeLabel(o.type)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}

function CelebrationsCard({ items }: { items: HrOverview["celebrations"] }) {
  const t = useT();
  return (
    <WidgetCard
      icon={<Gift />}
      title={t("hr.overview.celebrations.title")}
      subtitle={t("hr.overview.celebrations.subtitle")}
    >
      <ul className="space-y-3">
        {items.map((c) => {
          const emp = employeeById(c.employeeId);
          const d = localDate(c.date);
          return (
            <li key={`${c.employeeId}-${c.kind}`} className="flex items-center gap-3">
              <div className="relative">
                <Avatar name={emp?.name} size="md" />
                <span
                  className={cn(
                    "absolute -bottom-1 -end-1 flex size-5 items-center justify-center rounded-full ring-2 ring-card [&_svg]:size-3",
                    c.kind === "birthday" ? "bg-pink-500 text-white" : "bg-primary text-primary-foreground",
                  )}
                >
                  {c.kind === "birthday" ? <Cake /> : <BriefcaseBusiness />}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{emp?.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {c.kind === "birthday"
                    ? t("hr.overview.celebrations.birthday")
                    : t("hr.overview.celebrations.anniversary", { count: c.years ?? 1 })}
                </p>
              </div>
              <div className="shrink-0 text-center leading-none">
                <p className="text-[10px] uppercase text-muted-foreground">{formatDate(d, { month: "short" })}</p>
                <p className="mt-0.5 text-base font-bold">{formatDate(d, { day: "numeric" })}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </WidgetCard>
  );
}

function DepartmentsCard({ data, byType }: { data: HrOverview["byDepartment"]; byType: HrOverview["byType"] }) {
  const t = useT();
  const total = data.reduce((s, d) => s + d.count, 0);
  const typeTotal = byType.reduce((s, d) => s + d.count, 0);

  return (
    <WidgetCard
      icon={<Users />}
      title={t("hr.overview.departments.title")}
      subtitle={t("hr.overview.departments.subtitle")}
    >
      <BreakdownList
        items={data.slice(0, 6).map((d) => ({
          label: departmentName(d.departmentId),
          value: d.count,
          percent: (d.count / total) * 100,
        }))}
        valueFormatter={(v) => t("hr.overview.departments.people", { count: Number(v) })}
      />
      <div className="mt-5 border-t pt-4">
        <p className="mb-2 text-xs font-medium text-muted-foreground">{t("hr.overview.types.title")}</p>
        <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
          {byType.map((d, i) => (
            <div
              key={d.type}
              className={["bg-primary", "bg-info", "bg-warning", "bg-violet-500"][i]}
              style={{ width: `${(d.count / typeTotal) * 100}%` }}
            />
          ))}
        </div>
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          {byType.map((d, i) => (
            <li key={d.type} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", ["bg-primary", "bg-info", "bg-warning", "bg-violet-500"][i])} />
                {employmentTypeLabel(d.type)}
              </span>
              <span className="numeric text-muted-foreground">{formatNumber(d.count)}</span>
            </li>
          ))}
        </ul>
      </div>
    </WidgetCard>
  );
}

function HiringCard({ jobs }: { jobs: HrOverview["openJobs"] }) {
  const t = useT();
  return (
    <WidgetCard
      className="h-full"
      icon={<BriefcaseBusiness />}
      title={t("hr.overview.hiring.title")}
      subtitle={t("hr.overview.hiring.subtitle")}
      action={
        <Link to="/hr/recruitment" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          {t("common.actions.viewAll")}
        </Link>
      }
      contentClassName="px-0 pb-2 sm:px-0 sm:pb-2"
    >
      <ul className="divide-y">
        {jobs.map(({ job, candidates }) => (
          <li key={job.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <span className={cn("size-2.5 shrink-0 rounded-full", departmentAccent[job.departmentId])} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{job.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {departmentName(job.departmentId)} · {job.location}
              </p>
            </div>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {t("hr.overview.hiring.candidates", { count: candidates })}
            </span>
            <StatusBadge tone={jobTone[job.status]}>{jobStatusLabel(job.status)}</StatusBadge>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
