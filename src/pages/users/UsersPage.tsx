import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Trash2, Eye, Pencil, Users as UsersIcon } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { RowActions } from "@/components/ui/row-actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { DataTable } from "@/components/data-table";
import { useUsers, useDeleteUser, useDeleteUsers } from "@/hooks/use-users";
import type { User } from "@/lib/mock/users";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { useT } from "@/i18n";
import { DEPARTMENTS, ROLES, STATUSES, departmentLabel, roleLabel, statusLabel } from "./labels";

const statusTone = (status: User["status"]) =>
  status === "active" ? "success" : status === "pending" ? "warning" : "muted";

const roleVariant = (role: User["role"]) =>
  role === "admin" ? "default" : role === "manager" ? "secondary" : "outline";

export default function UsersPage() {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [deleteUserId, setDeleteUserId] = React.useState<string | null>(null);
  const [bulkDelete, setBulkDelete] = React.useState<{ ids: string[]; clear: () => void } | null>(null);

  const { data, isLoading, isFetching } = useUsers({ page: 1, pageSize: Number.MAX_SAFE_INTEGER });
  const users = React.useMemo(() => data?.data ?? [], [data]);

  const deleteUserMutation = useDeleteUser();
  const deleteUsersMutation = useDeleteUsers();

  const columns = React.useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "user",
        header: t("users.fields.user"),
        accessorFn: (u) => `${u.name} ${u.email}`,
        sortingFn: (a, b) => a.original.name.localeCompare(b.original.name),
        meta: {
          label: t("users.fields.user"),
          filter: { type: "text", placeholder: t("users.list.userFilterPlaceholder") },
          cellClassName: "max-w-0 sm:max-w-none",
          exportValue: (u) => u.name,
        },
        enableHiding: false,
        cell: ({ row, table }) => {
          const user = row.original;
          const showRole = !table.getColumn("role")?.getIsVisible();
          const showStatus = !table.getColumn("status")?.getIsVisible();
          return (
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={user.name} src={user.avatarUrl} size="sm" />
              <div className="min-w-0">
                <Link
                  to={`/users/${user.id}`}
                  className="block truncate text-sm font-medium text-foreground hover:underline"
                >
                  {user.name}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                {(showRole || showStatus) && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {showRole && <Badge variant={roleVariant(user.role)}>{roleLabel(user.role)}</Badge>}
                    {showStatus && (
                      <StatusBadge tone={statusTone(user.status)}>{statusLabel(user.status)}</StatusBadge>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: "email",
        header: t("users.fields.email"),
        accessorKey: "email",
        meta: { label: t("users.fields.email"), filter: { type: "text" }, defaultHidden: true },
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.email}</span>,
      },
      {
        id: "role",
        header: t("users.fields.role"),
        accessorKey: "role",
        meta: {
          label: t("users.fields.role"),
          filter: {
            type: "select",
            options: ROLES.map((value) => ({ value, label: roleLabel(value) })),
            toolbar: true,
          },
          hideBelow: "sm",
          exportValue: (u) => roleLabel(u.role),
        },
        cell: ({ row }) => (
          <Badge variant={roleVariant(row.original.role)}>{roleLabel(row.original.role)}</Badge>
        ),
      },
      {
        id: "department",
        header: t("users.fields.department"),
        accessorKey: "department",
        meta: {
          label: t("users.fields.department"),
          filter: {
            type: "select",
            options: DEPARTMENTS.map((value) => ({ value, label: departmentLabel(value) })),
          },
          hideBelow: "lg",
          exportValue: (u) => departmentLabel(u.department),
        },
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{departmentLabel(row.original.department)}</span>
        ),
      },
      {
        id: "status",
        header: t("users.fields.status"),
        accessorKey: "status",
        meta: {
          label: t("users.fields.status"),
          filter: {
            type: "select",
            options: STATUSES.map((value) => ({ value, label: statusLabel(value) })),
            toolbar: true,
          },
          hideBelow: "md",
          exportValue: (u) => statusLabel(u.status),
        },
        cell: ({ row }) => (
          <StatusBadge tone={statusTone(row.original.status)}>{statusLabel(row.original.status)}</StatusBadge>
        ),
      },
      {
        id: "joinedAt",
        header: t("users.fields.joined"),
        accessorKey: "joinedAt",
        meta: { label: t("users.fields.joined"), filter: { type: "date" }, hideBelow: "xl" },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(row.original.joinedAt)}</span>
        ),
      },
      {
        id: "lastSeen",
        header: t("users.fields.lastSeen"),
        accessorKey: "lastSeen",
        meta: { label: t("users.fields.lastSeen"), filter: { type: "date" }, defaultHidden: true },
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            {formatRelativeTime(row.original.lastSeen)}
          </span>
        ),
      },
      {
        id: "location",
        header: t("users.fields.location"),
        accessorFn: (u) => u.location ?? "",
        meta: { label: t("users.fields.location"), filter: { type: "select" }, defaultHidden: true },
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.location || "—"}</span>,
      },
      {
        id: "phone",
        header: t("users.fields.phone"),
        accessorFn: (u) => u.phone ?? "",
        meta: { label: t("users.fields.phone"), filter: { type: "text" }, defaultHidden: true },
        cell: ({ row }) => (
          <span dir="ltr" className="whitespace-nowrap font-mono text-xs text-muted-foreground">
            {row.original.phone || "—"}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("users.fields.actions")}</span>,
        meta: { label: t("users.fields.actions"), headerClassName: "w-12", cellClassName: "w-12 text-end" },
        enableSorting: false,
        enableHiding: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <RowActions
            actions={[
              {
                label: t("users.list.viewProfile"),
                icon: <Eye className="size-3.5" />,
                onClick: () => navigate(`/users/${row.original.id}`),
              },
              {
                label: t("users.list.editUser"),
                icon: <Pencil className="size-3.5" />,
                onClick: () => navigate(`/users/${row.original.id}/edit`),
              },
              {
                label: t("common.actions.delete"),
                icon: <Trash2 className="size-3.5" />,
                tone: "destructive",
                onClick: () => setDeleteUserId(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [navigate, t],
  );

  const handleDeleteSingle = async () => {
    if (!deleteUserId) return;
    try {
      await deleteUserMutation.mutateAsync(deleteUserId);
      toast({
        title: t("users.toast.deletedTitle"),
        description: t("users.toast.deletedDescription"),
        tone: "success",
      });
      setDeleteUserId(null);
    } catch {
      toast({ title: t("common.toast.error"), description: t("users.toast.deleteFailed"), tone: "error" });
    }
  };

  const handleBulkDelete = async () => {
    if (!bulkDelete) return;
    try {
      await deleteUsersMutation.mutateAsync(bulkDelete.ids);
      toast({
        title: t("users.toast.bulkDeletedTitle"),
        description: t("users.toast.bulkDeletedDescription", { count: bulkDelete.ids.length }),
        tone: "success",
      });
      bulkDelete.clear();
      setBulkDelete(null);
    } catch {
      toast({ title: t("common.toast.error"), description: t("users.toast.bulkDeleteFailed"), tone: "error" });
    }
  };

  const bulkCount = bulkDelete?.ids.length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("users.list.title")}
        description={t("users.list.description")}
        actions={
          <Link to="/users/new">
            <Button size="sm">
              <Plus className="size-4" />
              {t("users.list.addUser")}
            </Button>
          </Link>
        }
      />

      <DataTable
        columns={columns}
        data={users}
        getRowId={(u) => u.id}
        isLoading={isLoading}
        isFetching={isFetching}
        storageKey="users"
        searchPlaceholder={t("users.list.searchPlaceholder")}
        resultLabel={(count) => t("users.list.count", { count })}
        exportFilename="users"
        enableRowSelection
        initialSorting={[{ id: "joinedAt", desc: true }]}
        bulkActions={(rows, clear) => (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setBulkDelete({ ids: rows.map((r) => r.id), clear })}
          >
            <Trash2 className="size-3.5" />
            {t("common.actions.delete")}
          </Button>
        )}
        emptyState={{
          icon: <UsersIcon />,
          title: t("users.list.emptyTitle"),
          description: t("users.list.emptyDescription"),
          action: (
            <Link to="/users/new">
              <Button size="sm">
                <Plus className="size-4" />
                {t("users.list.addUser")}
              </Button>
            </Link>
          ),
        }}
      />

      <ConfirmDialog
        open={!!deleteUserId}
        onClose={() => setDeleteUserId(null)}
        title={t("users.list.deleteTitle")}
        description={t("users.list.deleteDescription")}
        confirmLabel={t("users.list.deleteConfirm")}
        tone="destructive"
        onConfirm={handleDeleteSingle}
        loading={deleteUserMutation.isPending}
      />

      <ConfirmDialog
        open={!!bulkDelete}
        onClose={() => setBulkDelete(null)}
        title={t("users.list.bulkDeleteTitle", { count: bulkCount })}
        description={t("users.list.bulkDeleteDescription")}
        confirmLabel={t("users.list.bulkDeleteTitle", { count: bulkCount })}
        tone="destructive"
        onConfirm={handleBulkDelete}
        loading={deleteUsersMutation.isPending}
      />
    </div>
  );
}
