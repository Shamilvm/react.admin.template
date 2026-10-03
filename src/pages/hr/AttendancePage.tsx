import * as React from "react";
import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Clock, LogIn, Plane, Timer, UserX } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge, type StatusBadgeProps } from "@/components/ui/status-badge";
import { Tabs } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable } from "@/components/data-table";
import { WidgetCard } from "@/components/dashboard";
import { useAttendance, useTodayAttendance } from "@/hooks/use-hr";
import { useT } from "@/i18n";
import { ATTENDANCE_CODES, ATTENDANCE_MONTH, DEPARTMENTS, employeeById, type AttendanceRow, type TodayCheckIn } from "@/lib/mock/hr";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { SummaryTile } from "../finance/summary-tile";
import { attendanceColor, attendanceLabel, departmentName } from "./hr-labels";

type Tab = "today" | "register";

const STATUS_TONE: Record<TodayCheckIn["status"], NonNullable<StatusBadgeProps["tone"]>> = {
  present: "success",
  late: "warning",
  remote: "info",
  absent: "destructive",
  leave: "muted",
};

/** Formats "09:18" in the active locale's clock style. */
const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return formatDate(new Date(2026, 8, 30, h, m), { hour: "numeric", minute: "2-digit" });
};

export default function AttendancePage() {
  const t = useT();
  const [tab, setTab] = React.useState<Tab>("today");

  return (
    <div className="space-y-6">
      <PageHeader title={t("hr.attendance.title")} description={t("hr.attendance.description")} />
      <Tabs
        tabs={[
          { id: "today", label: t("hr.attendance.tabs.today") },
          { id: "register", label: t("hr.attendance.tabs.register") },
        ]}
        active={tab}
        onChange={(v) => setTab(v as Tab)}
      />
      {tab === "today" ? <TodayView /> : <RegisterView />}
    </div>
  );
}

function TodayView() {
  const t = useT();
  const { data, isLoading, isFetching } = useTodayAttendance();
  const rows = React.useMemo(() => data ?? [], [data]);

  const count = (s: TodayCheckIn["status"]) => rows.filter((r) => r.status === s).length;
  const working = rows.filter((r) => r.hours > 0);
  const avgHours = working.length ? working.reduce((s, r) => s + r.hours, 0) / working.length : 0;
  const total = rows.length;

  const columns = React.useMemo<ColumnDef<TodayCheckIn>[]>(
    () => [
      {
        id: "employee",
        header: t("hr.attendance.columns.employee"),
        accessorFn: (r) => employeeById(r.employeeId)?.name ?? "",
        enableHiding: false,
        meta: { label: t("hr.attendance.columns.employee"), filter: { type: "text" }, cellClassName: "max-w-0 md:max-w-none" },
        cell: ({ row }) => {
          const e = employeeById(row.original.employeeId);
          return (
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={e?.name} size="sm" />
              <div className="min-w-0">
                <Link to={`/hr/employees/${e?.id}`} className="block truncate text-sm font-medium hover:underline">
                  {e?.name}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{e?.title}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "department",
        header: t("hr.attendance.columns.department"),
        accessorFn: (r) => employeeById(r.employeeId)?.departmentId ?? "",
        meta: {
          label: t("hr.attendance.columns.department"),
          filter: { type: "select", options: DEPARTMENTS.map((d) => ({ label: d.name, value: d.id })), toolbar: true },
          hideBelow: "lg",
          exportValue: (r) => departmentName(employeeById(r.employeeId)?.departmentId ?? ""),
        },
        cell: ({ getValue }) => <span className="whitespace-nowrap text-xs">{departmentName(getValue<string>())}</span>,
      },
      {
        id: "checkIn",
        header: t("hr.attendance.columns.checkIn"),
        accessorFn: (r) => r.checkIn ?? "",
        meta: { label: t("hr.attendance.columns.checkIn"), hideBelow: "sm" },
        cell: ({ row }) =>
          row.original.checkIn ? (
            <span className={cn("numeric whitespace-nowrap text-sm", row.original.status === "late" && "font-medium text-warning")}>
              {clock(row.original.checkIn)}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: "checkOut",
        header: t("hr.attendance.columns.checkOut"),
        accessorFn: (r) => r.checkOut ?? "",
        meta: { label: t("hr.attendance.columns.checkOut"), hideBelow: "md" },
        cell: ({ row }) =>
          row.original.checkOut ? (
            <span className="numeric whitespace-nowrap text-sm">{clock(row.original.checkOut)}</span>
          ) : row.original.checkIn ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-success">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              {t("hr.attendance.stillIn")}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: "hours",
        header: t("hr.attendance.columns.hours"),
        accessorKey: "hours",
        meta: { label: t("hr.attendance.columns.hours"), filter: { type: "number", step: 0.5 }, align: "right", hideBelow: "md" },
        cell: ({ row }) =>
          row.original.hours ? (
            <span className="numeric whitespace-nowrap text-sm">
              {t("hr.attendance.hoursValue", { hours: formatNumber(row.original.hours, { maximumFractionDigits: 1 }) })}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: "status",
        header: t("hr.attendance.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("hr.attendance.columns.status"),
          filter: {
            type: "select",
            options: (["present", "late", "remote", "absent", "leave"] as const).map((v) => ({ label: attendanceLabel(v), value: v })),
            toolbar: true,
          },
          exportValue: (r) => attendanceLabel(r.status),
        },
        cell: ({ row }) => <StatusBadge tone={STATUS_TONE[row.original.status]}>{attendanceLabel(row.original.status)}</StatusBadge>,
      },
    ],
    [t],
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-5">
        <SummaryTile
          label={t("hr.attendance.summary.present")}
          value={formatNumber(count("present") + count("late") + count("remote"))}
          caption={t("hr.attendance.summary.ofTotal", { total: formatNumber(total) })}
          icon={<LogIn />}
          className="bg-success/10 text-success"
        />
        <SummaryTile
          label={t("hr.attendance.summary.late")}
          value={formatNumber(count("late"))}
          caption={t("hr.attendance.summary.ofTotal", { total: formatNumber(total) })}
          icon={<Clock />}
          className="bg-warning/10 text-warning"
        />
        <SummaryTile
          label={t("hr.attendance.summary.absent")}
          value={formatNumber(count("absent"))}
          caption={t("hr.attendance.summary.ofTotal", { total: formatNumber(total) })}
          icon={<UserX />}
          className="bg-destructive/10 text-destructive"
        />
        <SummaryTile
          label={t("hr.attendance.summary.leave")}
          value={formatNumber(count("leave"))}
          caption={t("hr.attendance.summary.ofTotal", { total: formatNumber(total) })}
          icon={<Plane />}
          className="bg-violet-500/10 text-violet-600 dark:text-violet-400"
        />
        <SummaryTile
          label={t("hr.attendance.summary.avgHours")}
          value={t("hr.attendance.hoursValue", { hours: formatNumber(avgHours, { maximumFractionDigits: 1 }) })}
          caption={formatDate(new Date(2026, 8, 30), { weekday: "long", month: "short", day: "numeric" })}
          icon={<Timer />}
          className="bg-info/10 text-info"
        />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.employeeId}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="hr-attendance-today"
        searchPlaceholder={t("hr.attendance.search")}
        resultLabel={(n) => t("hr.attendance.count", { count: n })}
        exportFilename="attendance-today"
        initialSorting={[{ id: "checkIn", desc: false }]}
        emptyState={{ icon: <Clock />, title: t("hr.attendance.emptyTitle"), description: t("hr.attendance.emptyBody") }}
      />
    </div>
  );
}

function RegisterView() {
  const t = useT();
  const { data, isLoading } = useAttendance();

  if (isLoading || !data) return <Skeleton className="h-[36rem] rounded-xl" />;

  const { year, month, days } = ATTENDANCE_MONTH;
  const dates = Array.from({ length: days }, (_, i) => new Date(year, month, i + 1));
  const workingDays = data[0]?.days.filter((d) => d !== "weekend" && d !== "holiday").length ?? 0;
  const legend = ATTENDANCE_CODES;

  const summarize = (row: AttendanceRow) => {
    const present = row.days.filter((d) => d === "present" || d === "late" || d === "remote").length;
    return { present, rate: workingDays ? present / workingDays : 0 };
  };

  return (
    <WidgetCard
      title={t("hr.attendance.register.title")}
      subtitle={t("hr.attendance.register.subtitle", { days: workingDays })}
      contentClassName="px-0 pb-0 sm:px-0 sm:pb-0"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pb-4 sm:px-5">
        <span className="text-xs font-medium text-muted-foreground">{t("hr.attendance.register.legend")}</span>
        {legend.map((code) => (
          <span key={code} className="inline-flex items-center gap-1.5 text-xs">
            <span className={cn("size-3 rounded-sm", attendanceColor[code])} />
            {attendanceLabel(code)}
          </span>
        ))}
      </div>
      <div className="scrollbar-slim overflow-x-auto border-t">
        <table className="w-full border-separate border-spacing-0 text-xs">
          <thead>
            <tr className="text-muted-foreground">
              <th className="sticky start-0 z-10 min-w-48 border-b bg-card px-4 py-2 text-start font-medium sm:px-5">
                {t("hr.attendance.register.employee")}
              </th>
              {dates.map((d) => {
                const weekend = d.getDay() === 0 || d.getDay() === 6;
                return (
                  <th key={d.getDate()} className={cn("border-b px-0.5 py-1.5 text-center font-medium", weekend && "text-muted-foreground/50")}>
                    <div className="text-[10px] leading-none">{formatDate(d, { weekday: "narrow" })}</div>
                    <div className="numeric mt-1">{formatNumber(d.getDate())}</div>
                  </th>
                );
              })}
              <th className="border-b px-3 py-2 text-end font-medium">{t("hr.attendance.register.presentDays")}</th>
              <th className="border-b px-4 py-2 text-end font-medium sm:px-5">{t("hr.attendance.register.rate")}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const e = employeeById(row.employeeId);
              const { present, rate } = summarize(row);
              return (
                <tr key={row.employeeId} className="group">
                  <td className="sticky start-0 z-10 border-b bg-card px-4 py-1.5 group-hover:bg-muted sm:px-5">
                    <div className="flex items-center gap-2">
                      <Avatar name={e?.name} size="xs" />
                      <span className="truncate font-medium">{e?.name}</span>
                    </div>
                  </td>
                  {row.days.map((code, i) => (
                    <td key={i} className="border-b px-0.5 py-1.5 group-hover:bg-muted/50">
                      <span
                        title={`${formatDate(dates[i], { month: "short", day: "numeric" })} · ${attendanceLabel(code)}`}
                        className={cn("mx-auto block size-4 rounded-sm", attendanceColor[code])}
                      />
                    </td>
                  ))}
                  <td className="numeric border-b px-3 py-1.5 text-end font-medium group-hover:bg-muted/50">
                    {formatNumber(present)}/{formatNumber(workingDays)}
                  </td>
                  <td
                    className={cn(
                      "numeric border-b px-4 py-1.5 text-end font-semibold group-hover:bg-muted/50 sm:px-5",
                      rate >= 0.9 ? "text-success" : rate >= 0.75 ? "text-warning" : "text-destructive",
                    )}
                  >
                    {formatNumber(rate, { style: "percent" })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}
