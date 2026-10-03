import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Users } from "lucide-react";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { Switch } from "@/components/ui/switch";
import { Pagination } from "@/components/ui/pagination";
import { DescriptionList } from "@/components/ui/description-list";
import { DataTable } from "@/components/data-table";
import { useT, type TKey } from "@/i18n";
import { EMPLOYEES } from "@/lib/mock/hr";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { Showcase, ShowcasePage } from "./showcase";

const ROWS = EMPLOYEES.slice(0, 6).map((e, i) => ({
  id: e.id,
  name: e.name,
  email: e.email,
  role: e.title,
  team: e.departmentId,
  status: (["active", "active", "pending", "active", "inactive", "active"] as const)[i],
  amount: Math.round(e.salary / 12),
}));
type Row = (typeof ROWS)[number];

const TONE = { active: "success", pending: "warning", inactive: "muted" } as const;

export default function TablesPage() {
  const t = useT();
  const [striped, setStriped] = React.useState(true);
  const [compact, setCompact] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>(["e2"]);
  const [page, setPage] = React.useState(3);
  const [pageSize, setPageSize] = React.useState(10);

  const sections = [
    { id: "basic", title: t("uiKit.tables.basic.title") },
    { id: "data", title: t("uiKit.tables.data.title") },
    { id: "pagination", title: t("uiKit.tables.pagination.title") },
    { id: "description", title: t("uiKit.tables.descriptionList.title") },
  ];

  const statusLabel = (s: Row["status"]) => t(`common.status.${s}` as TKey);
  const allSelected = selected.length === ROWS.length;

  const columns = React.useMemo<ColumnDef<Row>[]>(() => {
    const label = (s: Row["status"]) => t(`common.status.${s}` as TKey);
    return [
      {
        id: "name",
        header: t("uiKit.tables.columns.name"),
        accessorFn: (r) => `${r.name} ${r.email}`,
        enableHiding: false,
        meta: { label: t("uiKit.tables.columns.name"), filter: { type: "text" }, exportValue: (r) => r.name },
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.original.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{row.original.name}</p>
              <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        id: "role",
        header: t("uiKit.tables.columns.role"),
        accessorKey: "role",
        meta: { label: t("uiKit.tables.columns.role"), filter: { type: "text" }, hideBelow: "md" },
      },
      {
        id: "status",
        header: t("uiKit.tables.columns.status"),
        accessorKey: "status",
        meta: {
          label: t("uiKit.tables.columns.status"),
          filter: {
            type: "select",
            toolbar: true,
            options: (["active", "pending", "inactive"] as const).map((v) => ({ label: label(v), value: v })),
          },
        },
        cell: ({ row }) => <StatusBadge tone={TONE[row.original.status]}>{label(row.original.status)}</StatusBadge>,
      },
      {
        id: "amount",
        header: t("uiKit.tables.columns.amount"),
        accessorKey: "amount",
        meta: { label: t("uiKit.tables.columns.amount"), filter: { type: "number", format: formatCurrency }, align: "right" },
        cell: ({ row }) => <span className="numeric font-medium">{formatCurrency(row.original.amount)}</span>,
      },
    ];
  }, [t]);

  return (
    <ShowcasePage title={t("uiKit.tables.title")} description={t("uiKit.tables.description")} sections={sections}>
      <Showcase
        id="basic"
        title={t("uiKit.tables.basic.title")}
        description={t("uiKit.tables.basic.description")}
        className="space-y-4"
        code={`
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

<Table>
  <TableHeader>
    <TableRow><TableHead>Name</TableHead><TableHead className="text-end">Amount</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    {rows.map((r) => (
      <TableRow key={r.id} selected={selected.includes(r.id)}>
        <TableCell>{r.name}</TableCell>
        <TableCell className="text-end">{formatCurrency(r.amount)}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>`}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Switch label={t("uiKit.tables.striped")} checked={striped} onCheckedChange={setStriped} />
          <Switch label={t("uiKit.tables.compact")} checked={compact} onCheckedChange={setCompact} />
          <span className="text-xs text-muted-foreground sm:ms-auto">{t("uiKit.tables.selected", { count: selected.length })}</span>
        </div>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    aria-label={t("common.actions.selectAll")}
                    className="size-4 accent-[hsl(var(--primary))]"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = selected.length > 0 && !allSelected;
                    }}
                    onChange={() => setSelected(allSelected ? [] : ROWS.map((r) => r.id))}
                  />
                </TableHead>
                <TableHead>{t("uiKit.tables.columns.name")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("uiKit.tables.columns.role")}</TableHead>
                <TableHead>{t("uiKit.tables.columns.status")}</TableHead>
                <TableHead className="text-end">{t("uiKit.tables.columns.amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((r, i) => {
                const isSelected = selected.includes(r.id);
                return (
                  <TableRow key={r.id} selected={isSelected} className={cn(striped && i % 2 === 1 && !isSelected && "bg-muted/30")}>
                    <TableCell className={cn(compact && "py-1.5")}>
                      <input
                        type="checkbox"
                        aria-label={r.name}
                        className="size-4 accent-[hsl(var(--primary))]"
                        checked={isSelected}
                        onChange={() => setSelected((s) => (isSelected ? s.filter((x) => x !== r.id) : [...s, r.id]))}
                      />
                    </TableCell>
                    <TableCell className={cn(compact && "py-1.5")}>
                      <div className="flex items-center gap-2.5">
                        {!compact && <Avatar name={r.name} size="sm" />}
                        <span className="font-medium">{r.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className={cn("hidden text-muted-foreground md:table-cell", compact && "py-1.5")}>{r.role}</TableCell>
                    <TableCell className={cn(compact && "py-1.5")}>
                      <StatusBadge tone={TONE[r.status]}>{statusLabel(r.status)}</StatusBadge>
                    </TableCell>
                    <TableCell className={cn("numeric text-end", compact && "py-1.5")}>{formatCurrency(r.amount)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={2} className="font-semibold">
                  {t("uiKit.tables.total")}
                </TableCell>
                <TableCell className="hidden md:table-cell" />
                <TableCell />
                <TableCell className="numeric text-end font-semibold">{formatCurrency(ROWS.reduce((s, r) => s + r.amount, 0))}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </Showcase>

      <Showcase
        id="data"
        title={t("uiKit.tables.data.title")}
        description={t("uiKit.tables.data.description")}
        code={`
import { DataTable } from "@/components/data-table";

const columns: ColumnDef<Row>[] = [
  { id: "name", header: "Name", accessorKey: "name", meta: { filter: { type: "text" } } },
  { id: "status", header: "Status", accessorKey: "status",
    meta: { filter: { type: "select", options, toolbar: true } } },
  { id: "amount", header: "Amount", accessorKey: "amount",
    meta: { filter: { type: "number" }, align: "right" } },
];

<DataTable columns={columns} data={rows} storageKey="my-table" exportFilename="rows" enableRowSelection />`}
      >
        <DataTable
          columns={columns}
          data={ROWS}
          getRowId={(r) => r.id}
          storageKey="ui-kit-table"
          exportFilename="ui-kit"
          enableRowSelection
          pageSizeOptions={[5, 10]}
          emptyState={{ icon: <Users />, title: t("uiKit.navigation.emptySamples.searchTitle") }}
        />
      </Showcase>

      <Showcase
        id="pagination"
        title={t("uiKit.tables.pagination.title")}
        description={t("uiKit.tables.pagination.description")}
        code={`
import { Pagination } from "@/components/ui/pagination";

<Pagination page={page} pageSize={pageSize} total={248} onPageChange={setPage} onPageSizeChange={setPageSize} />`}
      >
        <Pagination
          page={page}
          pageSize={pageSize}
          total={248}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
        />
      </Showcase>

      <Showcase
        id="description"
        title={t("uiKit.tables.descriptionList.title")}
        description={t("uiKit.tables.descriptionList.description")}
        code={`
import { DescriptionList } from "@/components/ui/description-list";

<DescriptionList columns={2} items={[{ term: "Name", detail: "Olivia Carter" }, …]} />`}
      >
        <DescriptionList
          columns={2}
          items={[
            { term: t("uiKit.tables.columns.name"), detail: ROWS[0].name },
            { term: t("uiKit.tables.columns.role"), detail: ROWS[0].role },
            { term: t("uiKit.tables.columns.status"), detail: <StatusBadge tone="success">{statusLabel("active")}</StatusBadge> },
            { term: t("uiKit.tables.columns.amount"), detail: formatCurrency(ROWS[0].amount) },
            { term: t("auth.email"), detail: ROWS[0].email },
            { term: t("hr.profile.fields.hireDate"), detail: formatDate(EMPLOYEES[0].hireDate, { dateStyle: "long" }) },
          ]}
        />
      </Showcase>
    </ShowcasePage>
  );
}
