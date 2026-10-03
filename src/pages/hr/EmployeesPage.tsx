import * as React from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, LayoutGrid, Mail, MapPin, MessageSquare, Phone, Rows3, UserSearch } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { RowActions } from "@/components/ui/row-actions";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/fields";
import { DataTable } from "@/components/data-table";
import { useEmployees } from "@/hooks/use-hr";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { useT } from "@/i18n";
import {
  DEPARTMENTS, EMPLOYEE_STATUSES, EMPLOYMENT_TYPES, WORK_MODES, employeeById, type Employee,
} from "@/lib/mock/hr";
import { cn, formatDate } from "@/lib/utils";
import {
  departmentAccent, departmentName, employeeStatusLabel, employeeTone, employmentTypeLabel, workModeLabel,
} from "./hr-labels";

type View = "table" | "grid";

export default function EmployeesPage() {
  const t = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const departmentParam = params.get("department");
  const [view, setView] = usePersistentState<View>("hr-employees-view", "table");
  const { data, isLoading, isFetching } = useEmployees();
  const employees = React.useMemo(() => data ?? [], [data]);

  const columns = React.useMemo<ColumnDef<Employee>[]>(() => {
    const deptOptions = DEPARTMENTS.map((d) => ({ label: d.name, value: d.id }));
    return [
      {
        id: "employee",
        header: t("hr.employees.columns.employee"),
        accessorFn: (e) => `${e.name} ${e.email}`,
        sortingFn: (a, b) => a.original.name.localeCompare(b.original.name),
        enableHiding: false,
        meta: {
          label: t("hr.employees.columns.employee"),
          filter: { type: "text" },
          exportValue: (e) => e.name,
          cellClassName: "max-w-0 md:max-w-none",
        },
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={row.original.name} size="md" />
            <div className="min-w-0">
              <Link
                to={`/hr/employees/${row.original.id}`}
                className="block truncate text-sm font-medium hover:text-primary hover:underline"
              >
                {row.original.name}
              </Link>
              <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        id: "employeeNo",
        header: t("hr.employees.columns.employeeNo"),
        accessorKey: "employeeNo",
        meta: { label: t("hr.employees.columns.employeeNo"), filter: { type: "text" }, defaultHidden: true },
        cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.employeeNo}</span>,
      },
      {
        id: "title",
        header: t("hr.employees.columns.title"),
        accessorKey: "title",
        meta: { label: t("hr.employees.columns.title"), filter: { type: "text" }, hideBelow: "lg" },
        cell: ({ row }) => <span className="whitespace-nowrap text-sm">{row.original.title}</span>,
      },
      {
        id: "department",
        header: t("hr.employees.columns.department"),
        accessorKey: "departmentId",
        meta: {
          label: t("hr.employees.columns.department"),
          filter: { type: "select", options: deptOptions, toolbar: true },
          hideBelow: "md",
          exportValue: (e) => departmentName(e.departmentId),
        },
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
            <span className={cn("size-2 rounded-full", departmentAccent[row.original.departmentId])} />
            {departmentName(row.original.departmentId)}
          </span>
        ),
      },
      {
        id: "manager",
        header: t("hr.employees.columns.manager"),
        accessorFn: (e) => employeeById(e.managerId)?.name ?? "",
        meta: { label: t("hr.employees.columns.manager"), filter: { type: "text" }, defaultHidden: true },
        cell: ({ getValue }) => <span className="whitespace-nowrap text-xs">{getValue<string>() || "—"}</span>,
      },
      {
        id: "location",
        header: t("hr.employees.columns.location"),
        accessorKey: "location",
        meta: { label: t("hr.employees.columns.location"), filter: { type: "text" }, hideBelow: "xl" },
        cell: ({ row }) => <span className="whitespace-nowrap text-xs text-muted-foreground">{row.original.location}</span>,
      },
      {
        id: "type",
        header: t("hr.employees.columns.type"),
        accessorKey: "employmentType",
        meta: {
          label: t("hr.employees.columns.type"),
          filter: { type: "select", options: EMPLOYMENT_TYPES.map((v) => ({ label: employmentTypeLabel(v), value: v })) },
          hideBelow: "xl",
          exportValue: (e) => employmentTypeLabel(e.employmentType),
        },
        cell: ({ row }) => <span className="whitespace-nowrap text-xs">{employmentTypeLabel(row.original.employmentType)}</span>,
      },
      {
        id: "workMode",
        header: t("hr.employees.columns.workMode"),
        accessorKey: "workMode",
        meta: {
          label: t("hr.employees.columns.workMode"),
          filter: { type: "select", options: WORK_MODES.map((v) => ({ label: workModeLabel(v), value: v })) },
          defaultHidden: true,
          exportValue: (e) => workModeLabel(e.workMode),
        },
        cell: ({ row }) => <span className="text-xs">{workModeLabel(row.original.workMode)}</span>,
      },
      {
        id: "hireDate",
        header: t("hr.employees.columns.hireDate"),
        accessorKey: "hireDate",
        meta: { label: t("hr.employees.columns.hireDate"), filter: { type: "date" }, hideBelow: "lg" },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(row.original.hireDate)}</span>
        ),
      },
      {
        id: "status",
        header: t("hr.employees.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("hr.employees.columns.status"),
          filter: {
            type: "select",
            options: EMPLOYEE_STATUSES.map((v) => ({ label: employeeStatusLabel(v), value: v })),
            toolbar: true,
          },
          hideBelow: "sm",
          exportValue: (e) => employeeStatusLabel(e.status),
        },
        cell: ({ row }) => (
          <StatusBadge tone={employeeTone[row.original.status]} className="whitespace-nowrap">
            {employeeStatusLabel(row.original.status)}
          </StatusBadge>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("hr.employees.columns.actions")}</span>,
        meta: { label: t("hr.employees.columns.actions"), headerClassName: "w-12", cellClassName: "w-12 text-end" },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <RowActions
            actions={[
              { label: t("hr.employees.viewProfile"), icon: <Eye className="size-3.5" />, onClick: () => navigate(`/hr/employees/${row.original.id}`) },
              { label: t("hr.employees.sendMessage"), icon: <MessageSquare className="size-3.5" />, onClick: () => navigate("/chat") },
              { label: t("hr.profile.email"), icon: <Mail className="size-3.5" />, onClick: () => (window.location.href = `mailto:${row.original.email}`) },
            ]}
          />
        ),
      },
    ];
  }, [navigate, t]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("hr.employees.title")}
        description={t("hr.employees.description")}
        actions={
          <SegmentedControl
            aria-label={t("hr.employees.view.table")}
            value={view}
            onChange={(v) => setView(v as View)}
            options={[
              { value: "table", label: t("hr.employees.view.table"), icon: <Rows3 /> },
              { value: "grid", label: t("hr.employees.view.grid"), icon: <LayoutGrid /> },
            ]}
          />
        }
      />

      {view === "table" ? (
        <DataTable
          columns={columns}
          data={employees}
          getRowId={(e) => e.id}
          isLoading={isLoading}
          isFetching={isFetching}
          storageKey="hr-employees"
          searchPlaceholder={t("hr.employees.search")}
          resultLabel={(count) => t("hr.employees.count", { count })}
          exportFilename="employees"
          enableRowSelection
          initialSorting={[{ id: "employee", desc: false }]}
          initialColumnFilters={departmentParam ? [{ id: "department", value: [departmentParam] }] : undefined}
          emptyState={{ icon: <UserSearch />, title: t("hr.employees.emptyTitle"), description: t("hr.employees.emptyBody") }}
        />
      ) : (
        <EmployeeGrid employees={employees} loading={isLoading} initialDepartment={departmentParam ?? ""} />
      )}
    </div>
  );
}

function EmployeeGrid({
  employees,
  loading,
  initialDepartment,
}: {
  employees: Employee[];
  loading: boolean;
  initialDepartment: string;
}) {
  const t = useT();
  const [search, setSearch] = React.useState("");
  const [department, setDepartment] = React.useState(initialDepartment);
  const [status, setStatus] = React.useState("");

  const filtered = employees.filter((e) => {
    const q = search.trim().toLowerCase();
    return (
      (!q || `${e.name} ${e.email} ${e.title}`.toLowerCase().includes(q)) &&
      (!department || e.departmentId === department) &&
      (!status || e.status === status)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("hr.employees.search")}
          className="h-9 sm:max-w-xs"
        />
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Select
            aria-label={t("hr.employees.columns.department")}
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            options={[{ label: t("hr.employees.allDepartments"), value: "" }, ...DEPARTMENTS.map((d) => ({ label: d.name, value: d.id }))]}
            className="sm:w-48"
          />
          <Select
            aria-label={t("hr.employees.columns.status")}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[{ label: t("hr.employees.allStatuses"), value: "" }, ...EMPLOYEE_STATUSES.map((s) => ({ label: employeeStatusLabel(s), value: s }))]}
            className="sm:w-40"
          />
        </div>
        <p className="text-sm text-muted-foreground sm:ms-auto">{t("hr.employees.count", { count: filtered.length })}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-60 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border bg-card">
          <EmptyState icon={<UserSearch />} title={t("hr.employees.emptyTitle")} description={t("hr.employees.emptyBody")} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((e) => (
            <article key={e.id} className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-shadow hover:shadow-overlay">
              <div className={cn("h-14 opacity-80", departmentAccent[e.departmentId])} />
              <div className="-mt-8 flex flex-1 flex-col items-center px-4 pb-4 text-center">
                <Avatar name={e.name} size="xl" className="ring-4 ring-card" />
                <Link
                  to={`/hr/employees/${e.id}`}
                  className="mt-2 font-semibold after:absolute after:inset-0 hover:text-primary"
                >
                  {e.name}
                </Link>
                <p className="text-xs text-muted-foreground">{e.title}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{departmentName(e.departmentId)}</span>
                  <StatusBadge tone={employeeTone[e.status]}>{employeeStatusLabel(e.status)}</StatusBadge>
                </div>
                <dl className="mt-4 w-full space-y-1.5 border-t pt-3 text-start text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Mail className="size-3.5 shrink-0" />
                    <span className="truncate">{e.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="size-3.5 shrink-0" />
                    <span dir="ltr">{e.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">{e.location}</span>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
