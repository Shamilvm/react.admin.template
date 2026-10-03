import type { StatusBadgeProps } from "@/components/ui/status-badge";
import { t, type TKey } from "@/i18n";
import {
  departmentById,
  type AttendanceCode, type CandidateStage, type EmployeeStatus, type EmploymentType, type JobStatus,
  type LeaveStatus, type LeaveType, type PayRunStatus, type WorkMode,
} from "@/lib/mock/hr";

type Tone = NonNullable<StatusBadgeProps["tone"]>;

export const employeeTone: Record<EmployeeStatus, Tone> = {
  active: "success",
  on_leave: "info",
  probation: "warning",
  terminated: "muted",
};

export const leaveTone: Record<LeaveStatus, Tone> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

export const payRunTone: Record<PayRunStatus, Tone> = {
  draft: "muted",
  processing: "warning",
  paid: "success",
};

export const jobTone: Record<JobStatus, Tone> = {
  open: "success",
  on_hold: "warning",
  closed: "muted",
  draft: "default",
};

/** Solid swatch per attendance code, used by the register grid, legend and donut. */
export const attendanceColor: Record<AttendanceCode, string> = {
  present: "bg-success",
  late: "bg-warning",
  remote: "bg-info",
  absent: "bg-destructive",
  leave: "bg-violet-500",
  holiday: "bg-primary/40",
  weekend: "bg-muted-foreground/15",
};

export const attendanceHsl: Record<Exclude<AttendanceCode, "holiday" | "weekend">, string> = {
  present: "hsl(var(--success))",
  late: "hsl(var(--warning))",
  remote: "hsl(var(--info))",
  absent: "hsl(var(--destructive))",
  leave: "#8b5cf6",
};

export const leaveColor: Record<LeaveType, string> = {
  annual: "bg-primary",
  sick: "bg-destructive",
  personal: "bg-info",
  parental: "bg-violet-500",
  unpaid: "bg-muted-foreground",
};

/** Accent per department for avatars, chips and org-chart nodes. */
export const departmentAccent: Record<string, string> = {
  exec: "bg-slate-500",
  eng: "bg-blue-500",
  product: "bg-violet-500",
  design: "bg-pink-500",
  marketing: "bg-orange-500",
  sales: "bg-emerald-500",
  finance: "bg-amber-500",
  hr: "bg-rose-500",
  ops: "bg-cyan-500",
};

export const employmentTypeLabel = (v: EmploymentType) => t(`hr.employmentType.${v}` as TKey);
export const employeeStatusLabel = (v: EmployeeStatus) => t(`hr.employeeStatus.${v}` as TKey);
export const workModeLabel = (v: WorkMode) => t(`hr.workMode.${v}` as TKey);
export const leaveTypeLabel = (v: LeaveType) => t(`hr.leaveType.${v}` as TKey);
export const leaveStatusLabel = (v: LeaveStatus) => t(`hr.leaveStatus.${v}` as TKey);
export const attendanceLabel = (v: AttendanceCode) => t(`hr.attendance.codes.${v}` as TKey);
export const payRunStatusLabel = (v: PayRunStatus) => t(`hr.payroll.status.${v}` as TKey);
export const jobStatusLabel = (v: JobStatus) => t(`hr.recruitment.jobStatus.${v}` as TKey);
export const stageLabel = (v: CandidateStage) => t(`hr.recruitment.stages.${v}` as TKey);
export const departmentName = (id: string) => departmentById(id)?.name ?? id;

export const TODAY = "2026-09-30";

/** Parses YYYY-MM-DD as a local date (avoids timezone day shifts). */
export const localDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Mon–Fri days between two ISO dates, inclusive. */
export function workingDays(start: string, end: string) {
  if (!start || !end || end < start) return 0;
  let count = 0;
  for (let d = localDate(start); d <= localDate(end); d.setDate(d.getDate() + 1)) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) count++;
  }
  return count;
}

/** Whole years and remaining months between an ISO date and TODAY. */
export function tenure(since: string) {
  const a = localDate(since);
  const b = localDate(TODAY);
  let months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (b.getDate() < a.getDate()) months--;
  return { years: Math.floor(months / 12), months: months % 12 };
}
