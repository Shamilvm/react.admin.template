import * as React from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Baby, Check, HeartPulse, Palmtree, Plane, Plus, User, X } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { Tabs } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/data-table";
import { WidgetCard } from "@/components/dashboard";
import { useCreateLeave, useLeaveBalances, useLeaveRequests, useUpdateLeaveStatus } from "@/hooks/use-hr";
import { t as translate, useT } from "@/i18n";
import { EMPLOYEES, LEAVE_TYPES, employeeById, type LeaveRequest, type LeaveStatus, type LeaveType } from "@/lib/mock/hr";
import { useAuthStore } from "@/store/auth.store";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import {
  leaveColor, leaveStatusLabel, leaveTone, leaveTypeLabel, localDate, TODAY, workingDays,
} from "./hr-labels";

type Tab = "requests" | "calendar";

const TYPE_ICON: Record<LeaveType, typeof Plane> = {
  annual: Palmtree,
  sick: HeartPulse,
  personal: User,
  parental: Baby,
  unpaid: Plane,
};

const fmtShort = (iso: string) => formatDate(localDate(iso), { month: "short", day: "numeric" });

export default function LeavePage() {
  const t = useT();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = React.useState<Tab>("requests");
  const { data, isLoading, isFetching } = useLeaveRequests();
  const { data: balances } = useLeaveBalances();
  const update = useUpdateLeaveStatus();
  const requests = React.useMemo(() => data ?? [], [data]);
  const formOpen = params.get("request") === "1";
  const setFormOpen = (open: boolean) => setParams(open ? { request: "1" } : {}, { replace: true });

  const decide = React.useCallback(
    async (ids: string[], status: LeaveStatus) => {
      await update.mutateAsync({ ids, status });
      toast({
        title: translate("hr.leave.toast.updatedTitle"),
        description: translate("hr.leave.toast.updatedBody", { count: ids.length, status: leaveStatusLabel(status).toLowerCase() }),
        tone: status === "approved" ? "success" : "info",
      });
    },
    [toast, update],
  );

  const columns = React.useMemo<ColumnDef<LeaveRequest>[]>(
    () => [
      {
        id: "employee",
        header: t("hr.leave.columns.employee"),
        accessorFn: (r) => employeeById(r.employeeId)?.name ?? "",
        enableHiding: false,
        meta: { label: t("hr.leave.columns.employee"), filter: { type: "text" }, cellClassName: "max-w-0 md:max-w-none" },
        cell: ({ row }) => {
          const e = employeeById(row.original.employeeId);
          return (
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={e?.name} size="sm" />
              <div className="min-w-0">
                <Link to={`/hr/employees/${e?.id}`} className="block truncate text-sm font-medium hover:underline">
                  {e?.name}
                </Link>
                <p className="truncate text-xs text-muted-foreground md:hidden">
                  {leaveTypeLabel(row.original.type)} · {fmtShort(row.original.start)}
                </p>
                <p className="hidden truncate text-xs text-muted-foreground md:block">{e?.title}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "type",
        header: t("hr.leave.columns.type"),
        accessorKey: "type",
        meta: {
          label: t("hr.leave.columns.type"),
          filter: { type: "select", options: LEAVE_TYPES.map((v) => ({ label: leaveTypeLabel(v), value: v })), toolbar: true },
          hideBelow: "md",
          exportValue: (r) => leaveTypeLabel(r.type),
        },
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
            <span className={cn("size-2 rounded-full", leaveColor[row.original.type])} />
            {leaveTypeLabel(row.original.type)}
          </span>
        ),
      },
      {
        id: "start",
        header: t("hr.leave.columns.dates"),
        accessorKey: "start",
        meta: { label: t("hr.leave.columns.dates"), filter: { type: "date" }, hideBelow: "md" },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs">
            {fmtShort(row.original.start)}
            {row.original.end !== row.original.start && ` – ${fmtShort(row.original.end)}`}
          </span>
        ),
      },
      {
        id: "days",
        header: t("hr.leave.columns.days"),
        accessorKey: "days",
        meta: { label: t("hr.leave.columns.days"), filter: { type: "number", step: 1 }, align: "right", hideBelow: "lg" },
        cell: ({ row }) => <span className="numeric whitespace-nowrap text-xs">{t("hr.leave.days", { count: row.original.days })}</span>,
      },
      {
        id: "reason",
        header: t("hr.leave.columns.reason"),
        accessorKey: "reason",
        meta: { label: t("hr.leave.columns.reason"), filter: { type: "text" }, hideBelow: "xl" },
        cell: ({ row }) => <span className="line-clamp-1 max-w-56 text-xs text-muted-foreground">{row.original.reason}</span>,
      },
      {
        id: "requestedAt",
        header: t("hr.leave.columns.requested"),
        accessorKey: "requestedAt",
        meta: { label: t("hr.leave.columns.requested"), filter: { type: "date" }, defaultHidden: true },
        cell: ({ row }) => <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(row.original.requestedAt)}</span>,
      },
      {
        id: "status",
        header: t("hr.leave.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("hr.leave.columns.status"),
          filter: {
            type: "select",
            options: (["pending", "approved", "rejected"] as const).map((v) => ({ label: leaveStatusLabel(v), value: v })),
            toolbar: true,
          },
          exportValue: (r) => leaveStatusLabel(r.status),
        },
        cell: ({ row }) => <StatusBadge tone={leaveTone[row.original.status]}>{leaveStatusLabel(row.original.status)}</StatusBadge>,
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("hr.leave.columns.actions")}</span>,
        meta: { label: t("hr.leave.columns.actions"), headerClassName: "w-12", cellClassName: "w-12 text-end" },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <RowActions
            actions={[
              { label: t("hr.leave.approve"), icon: <Check className="size-3.5" />, disabled: row.original.status !== "pending", onClick: () => decide([row.original.id], "approved") },
              { label: t("hr.leave.reject"), icon: <X className="size-3.5" />, tone: "destructive", disabled: row.original.status !== "pending", onClick: () => decide([row.original.id], "rejected") },
            ]}
          />
        ),
      },
    ],
    [decide, t],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("hr.leave.title")}
        description={t("hr.leave.description")}
        actions={
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus /> {t("hr.leave.request")}
          </Button>
        }
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("hr.leave.myBalances")}</h2>
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {(balances ?? []).map((b) => {
            const Icon = TYPE_ICON[b.type];
            const left = b.entitled - b.used - b.pending;
            return (
              <div key={b.type} className="rounded-xl border bg-card p-4 shadow-card">
                <div className="flex items-center gap-3">
                  <span className={cn("flex size-10 items-center justify-center rounded-lg text-white", leaveColor[b.type])}>
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">{leaveTypeLabel(b.type)}</p>
                    <p className="text-lg font-bold">{t("hr.leave.remaining", { count: left })}</p>
                  </div>
                </div>
                <Progress className="mt-3" value={((b.used + b.pending) / b.entitled) * 100} size="sm" indicatorClassName={leaveColor[b.type]} />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {t("hr.leave.usedOf", { used: b.used, pending: b.pending, total: b.entitled })}
                </p>
              </div>
            );
          })}
          {!balances && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </section>

      <Tabs
        tabs={[
          {
            id: "requests",
            label: t("hr.leave.tabs.requests"),
            badge: (
              <span className="rounded-full bg-warning/15 px-1.5 text-xs text-warning">
                {formatNumber(requests.filter((r) => r.status === "pending").length)}
              </span>
            ),
          },
          { id: "calendar", label: t("hr.leave.tabs.calendar") },
        ]}
        active={tab}
        onChange={(v) => setTab(v as Tab)}
      />

      {tab === "requests" ? (
        <DataTable
          columns={columns}
          data={requests}
          getRowId={(r) => r.id}
          isLoading={isLoading}
          isFetching={isFetching}
          storageKey="hr-leave"
          searchPlaceholder={t("hr.leave.search")}
          resultLabel={(n) => t("hr.leave.count", { count: n })}
          exportFilename="leave-requests"
          enableRowSelection
          initialSorting={[{ id: "requestedAt", desc: true }]}
          bulkActions={(rows, clear) => {
            const pending = rows.filter((r) => r.status === "pending").map((r) => r.id);
            return (
              <>
                <Button size="sm" variant="outline" disabled={!pending.length} onClick={async () => { await decide(pending, "approved"); clear(); }}>
                  <Check /> {t("hr.leave.approveSelected", { count: pending.length })}
                </Button>
                <Button size="sm" variant="outline" className="text-destructive" disabled={!pending.length} onClick={async () => { await decide(pending, "rejected"); clear(); }}>
                  <X /> {t("hr.leave.rejectSelected", { count: pending.length })}
                </Button>
              </>
            );
          }}
          emptyState={{ icon: <Plane />, title: t("hr.leave.emptyTitle"), description: t("hr.leave.emptyBody") }}
        />
      ) : (
        <TeamCalendar requests={requests} />
      )}

      <LeaveRequestModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        available={Object.fromEntries((balances ?? []).map((b) => [b.type, b.entitled - b.used - b.pending]))}
      />
    </div>
  );
}

/** Gantt-style strip of who's away, Mon Sep 28 → Sun Nov 1. */
function TeamCalendar({ requests }: { requests: LeaveRequest[] }) {
  const t = useT();
  const start = localDate("2026-09-28");
  const days = Array.from({ length: 35 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const first = key(days[0]);
  const last = key(days[days.length - 1]);
  const visible = requests
    .filter((r) => r.status !== "rejected" && r.end >= first && r.start <= last)
    .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <WidgetCard title={t("hr.leave.calendar.title")} subtitle={t("hr.leave.calendar.subtitle")} contentClassName="px-0 pb-0 sm:px-0 sm:pb-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pb-4 sm:px-5">
        {LEAVE_TYPES.map((type) => (
          <span key={type} className="inline-flex items-center gap-1.5 text-xs">
            <span className={cn("h-2.5 w-4 rounded-sm", leaveColor[type])} /> {leaveTypeLabel(type)}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 text-xs">
          <span className="h-2.5 w-4 rounded-sm bg-muted-foreground bg-[repeating-linear-gradient(135deg,transparent_0_3px,rgb(0_0_0/0.25)_3px_6px)]" /> {t("hr.leave.calendar.pending")}
        </span>
      </div>
      <div className="scrollbar-slim overflow-x-auto border-t">
        <div className="min-w-[56rem]">
          <div className="grid border-b text-[10px] text-muted-foreground" style={{ gridTemplateColumns: `12rem repeat(${days.length}, minmax(0, 1fr))` }}>
            <div className="sticky start-0 z-10 bg-card" />
            {days.map((d) => {
              const weekend = d.getDay() === 0 || d.getDay() === 6;
              const today = key(d) === TODAY;
              return (
                <div key={key(d)} className={cn("py-1.5 text-center", weekend && "bg-muted/50", today && "bg-primary/10 font-semibold text-primary")}>
                  <div>{formatDate(d, { weekday: "narrow" })}</div>
                  <div className="numeric mt-0.5 text-xs">{formatNumber(d.getDate())}</div>
                </div>
              );
            })}
          </div>
          {visible.map((r) => {
            const e = employeeById(r.employeeId);
            const from = Math.max(0, days.findIndex((d) => key(d) >= r.start));
            let to = days.findIndex((d) => key(d) > r.end);
            if (to === -1) to = days.length;
            return (
              <div
                key={r.id}
                className="group grid items-center border-b last:border-b-0"
                style={{ gridTemplateColumns: `12rem repeat(${days.length}, minmax(0, 1fr))` }}
              >
                <div className="sticky start-0 z-10 flex items-center gap-2 bg-card px-4 py-2 group-hover:bg-muted sm:px-5">
                  <Avatar name={e?.name} size="xs" />
                  <span className="truncate text-xs font-medium">{e?.name}</span>
                </div>
                {days.map((d, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-full",
                      (d.getDay() === 0 || d.getDay() === 6) && "bg-muted/50",
                      key(d) === TODAY && "bg-primary/10",
                    )}
                    style={{ gridColumn: i + 2, gridRow: 1 }}
                  />
                ))}
                <div
                  title={`${leaveTypeLabel(r.type)} · ${fmtShort(r.start)} – ${fmtShort(r.end)}`}
                  className={cn(
                    "z-[1] mx-0.5 flex h-6 items-center truncate rounded-md px-2 text-[10px] font-medium text-white",
                    leaveColor[r.type],
                    r.status === "pending" && "bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(0_0_0/0.18)_6px_12px)]",
                  )}
                  style={{ gridColumn: `${from + 2} / ${to + 2}`, gridRow: 1 }}
                >
                  {to - from > 1 && t("hr.leave.days", { count: r.days })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </WidgetCard>
  );
}

const createSchema = () =>
  z
    .object({
      type: z.enum(LEAVE_TYPES),
      start: z.string().min(1, translate("hr.leave.form.validation.start")),
      end: z.string().min(1, translate("hr.leave.form.validation.end")),
      reason: z.string().trim().max(300),
    })
    .refine((v) => !v.start || !v.end || v.end >= v.start, { path: ["end"], message: translate("hr.leave.form.validation.order") })
    .refine((v) => workingDays(v.start, v.end) > 0 || v.end < v.start, {
      path: ["end"],
      message: translate("hr.leave.form.validation.weekdays"),
    });

type LeaveForm = z.infer<ReturnType<typeof createSchema>>;

function LeaveRequestModal({
  open,
  onClose,
  available,
}: {
  open: boolean;
  onClose: () => void;
  available: Record<string, number>;
}) {
  const t = useT();
  const { toast } = useToast();
  const create = useCreateLeave();
  const userName = useAuthStore((s) => s.user?.name);
  const schema = React.useMemo(() => createSchema(), []);
  const defaults: LeaveForm = { type: "annual", start: "2026-10-12", end: "2026-10-16", reason: "" };
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<LeaveForm>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });
  const [type, start, end] = useWatch({ control, name: ["type", "start", "end"] });
  const days = workingDays(start, end);

  React.useEffect(() => {
    if (open) reset(defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = async (values: LeaveForm) => {
    const me = EMPLOYEES.find((e) => e.name === userName)?.id ?? "e31";
    await create.mutateAsync({ employeeId: me, data: { ...values, days } });
    toast({
      title: t("hr.leave.toast.createdTitle"),
      description: t("hr.leave.toast.createdBody", { days: t("hr.leave.days", { count: days }), type: leaveTypeLabel(values.type).toLowerCase() }),
      tone: "success",
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("hr.leave.form.title")}
      description={t("hr.leave.form.description")}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" form="leave-form" loading={create.isPending}>
            {t("hr.leave.form.submit")}
          </Button>
        </div>
      }
    >
      <form id="leave-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          label={t("hr.leave.form.type")}
          htmlFor="leave-type"
          hint={available[type] !== undefined ? t("hr.leave.form.available", { count: available[type] }) : undefined}
        >
          <Select id="leave-type" options={LEAVE_TYPES.map((v) => ({ label: leaveTypeLabel(v), value: v }))} {...register("type")} />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={t("hr.leave.form.start")} htmlFor="leave-start" required error={errors.start?.message}>
            <Input id="leave-start" type="date" invalid={!!errors.start} {...register("start")} />
          </FormField>
          <FormField label={t("hr.leave.form.end")} htmlFor="leave-end" required error={errors.end?.message}>
            <Input id="leave-end" type="date" invalid={!!errors.end} {...register("end")} />
          </FormField>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-primary/10 px-4 py-3">
          <span className="text-sm">{t("hr.leave.form.total")}</span>
          <span className="text-lg font-bold text-primary">{t("hr.leave.days", { count: days })}</span>
        </div>
        <FormField label={t("hr.leave.form.reason")} htmlFor="leave-reason">
          <Textarea id="leave-reason" rows={3} placeholder={t("hr.leave.form.reasonPlaceholder")} {...register("reason")} />
        </FormField>
      </form>
    </Modal>
  );
}
