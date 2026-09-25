import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Trash2,
  CheckCircle2,
  Key,
  Pencil,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { DescriptionList } from "@/components/ui/description-list";
import { Timeline } from "@/components/ui/timeline";
import { Tabs } from "@/components/ui/tabs";
import { PageSpinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useUser, useDeleteUser } from "@/hooks/use-users";
import { getIntlLocale, useT } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { departmentLabel, roleLabel, statusLabel } from "./labels";

const DATE_TIME: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

const daysAgo = (days: number, hours = 0, minutes = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const relativeDays = (days: number) =>
  new Intl.RelativeTimeFormat(getIntlLocale(), { numeric: "auto" }).format(-days, "day");

export default function UserDetailPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = React.useState("overview");
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const { data: user, isLoading } = useUser(id || "");
  const deleteUserMutation = useDeleteUser();

  const detailTabs = React.useMemo(
    () => [
      { id: "overview", label: t("users.detail.tabs.overview") },
      { id: "activity", label: t("users.detail.tabs.activity") },
      { id: "security", label: t("users.detail.tabs.security") },
    ],
    [t],
  );

  if (isLoading) {
    return <PageSpinner />;
  }

  if (!user) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/users")}>
          <ArrowLeft className="size-4" /> {t("users.backToUsers")}
        </Button>
        <div className="rounded-lg border p-8 text-center sm:p-12">
          <p className="text-base font-semibold">{t("users.detail.notFoundTitle")}</p>
          <p className="text-sm text-muted-foreground mt-1">{t("users.detail.notFoundDescription")}</p>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    try {
      await deleteUserMutation.mutateAsync(user.id);
      toast({
        title: t("users.toast.deletedTitle"),
        description: t("users.toast.deletedNamed", { name: user.name }),
        tone: "success",
      });
      navigate("/users");
    } catch {
      toast({
        title: t("common.toast.error"),
        description: t("users.toast.deleteFailed"),
        tone: "error",
      });
    }
  };

  const sendPasswordReset = () =>
    toast({
      title: t("users.toast.passwordResetTitle"),
      description: t("users.toast.passwordResetDescription", { email: user.email }),
      tone: "info",
    });

  const atTime = (day: string, date: Date) => t("users.detail.activity.at", { day, time: formatDate(date, TIME) });

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/users")}>
        <ArrowLeft className="size-4" />
        {t("users.backToUsers")}
      </Button>

      <PageHeader
        title={user.name}
        description={t("users.detail.memberOf", { department: departmentLabel(user.department) })}
        actions={
          <>
            <Button size="sm" onClick={() => navigate(`/users/${user.id}/edit`)}>
              <Pencil className="size-4" />
              {t("common.actions.edit")}
            </Button>
            <Button variant="outline" size="sm" onClick={sendPasswordReset}>
              <Key className="size-4" />
              {t("users.detail.resetPassword")}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="size-4" />
              {t("common.actions.delete")}
            </Button>
          </>
        }
      />

      {/* User Header Profile Card */}
      <Card>
        <CardContent>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-4 min-[400px]:flex-row min-[400px]:items-center">
              <Avatar name={user.name} src={user.avatarUrl} size="xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-words text-lg font-bold text-foreground sm:text-xl">{user.name}</h2>
                  <StatusBadge
                    tone={
                      user.status === "active"
                        ? "success"
                        : user.status === "pending"
                          ? "warning"
                          : "muted"
                    }
                  >
                    {statusLabel(user.status)}
                  </StatusBadge>
                  <Badge variant="outline">{roleLabel(user.role)}</Badge>
                </div>
                <div className="mt-2 flex flex-col gap-1.5 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <a href={`mailto:${user.email}`} className="flex min-w-0 items-center gap-1.5 hover:text-foreground">
                    <Mail className="size-3.5 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </a>
                  {user.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="size-3.5" />
                      <span dir="ltr">{user.phone}</span>
                    </span>
                  )}
                  {user.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5" />
                      {user.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Section */}
      <Tabs
        tabs={detailTabs}
        active={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("users.detail.account.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList
                columns={2}
                items={[
                  { term: t("users.detail.account.userId"), detail: user.id },
                  { term: t("users.detail.account.department"), detail: departmentLabel(user.department) },
                  { term: t("users.detail.account.roleLevel"), detail: roleLabel(user.role) },
                  { term: t("users.detail.account.status"), detail: statusLabel(user.status) },
                  { term: t("users.detail.account.joinedDate"), detail: formatDate(user.joinedAt) },
                  { term: t("users.detail.account.lastActive"), detail: formatDate(user.lastSeen, DATE_TIME) },
                ]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("users.detail.contact.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList
                columns={1}
                items={[
                  { term: t("users.detail.contact.workEmail"), detail: user.email },
                  {
                    term: t("users.detail.contact.phoneNumber"),
                    detail: user.phone ? <span dir="ltr">{user.phone}</span> : t("users.detail.contact.notSpecified"),
                  },
                  {
                    term: t("users.detail.contact.officeLocation"),
                    detail: user.location || t("users.detail.contact.remote"),
                  },
                  { term: t("users.detail.contact.timezone"), detail: t("users.detail.contact.timezoneValue") },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "activity" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("users.detail.activity.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Timeline
              entries={[
                {
                  id: "t1",
                  title: t("users.detail.activity.loggedIn"),
                  description: t("users.detail.activity.loggedInDescription", { ip: "192.168.1.100" }),
                  timestamp: atTime(t("common.time.today"), daysAgo(0, 10)),
                  tone: "success",
                },
                {
                  id: "t2",
                  title: t("users.detail.activity.profileUpdated"),
                  description: t("users.detail.activity.profileUpdatedDescription"),
                  timestamp: atTime(t("common.time.yesterday"), daysAgo(1, 15, 15)),
                  tone: "info",
                },
                {
                  id: "t3",
                  title: t("users.detail.activity.roleChanged", { role: roleLabel(user.role) }),
                  description: t("users.detail.activity.roleChangedDescription"),
                  timestamp: relativeDays(3),
                  tone: "warning",
                },
                {
                  id: "t4",
                  title: t("users.detail.activity.accountCreated"),
                  description: t("users.detail.activity.accountCreatedDescription"),
                  timestamp: formatDate(user.joinedAt),
                  tone: "default",
                },
              ]}
            />
          </CardContent>
        </Card>
      )}

      {activeTab === "security" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("users.detail.security.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">{t("users.detail.security.twoFactor")}</p>
                <p className="text-xs text-muted-foreground">{t("users.detail.security.twoFactorDescription")}</p>
              </div>
              <Badge variant="outline" className="self-start border-success/30 text-success sm:self-auto">
                <CheckCircle2 className="me-1 size-3" /> {t("common.status.active")}
              </Badge>
            </div>
            <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">{t("users.detail.security.passwordLastChanged")}</p>
                <p className="text-xs text-muted-foreground">{relativeDays(30)}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="self-start sm:self-auto"
                onClick={sendPasswordReset}
              >
                {t("common.actions.change")}
              </Button>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">{t("users.detail.security.activeSessions")}</p>
                <p className="text-xs text-muted-foreground">
                  {t("users.detail.security.activeSessionsDescription", { count: 1, city: "San Francisco" })}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="self-start sm:self-auto"
                onClick={() =>
                  toast({
                    title: t("users.toast.sessionsRevokedTitle"),
                    description: t("users.toast.sessionsRevokedDescription"),
                    tone: "success",
                  })
                }
              >
                {t("users.detail.security.revokeOthers")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("users.detail.deleteTitle", { name: user.name })}
        description={t("users.detail.deleteDescription")}
        confirmLabel={t("users.detail.deleteConfirm")}
        tone="destructive"
        onConfirm={handleDelete}
        loading={deleteUserMutation.isPending}
      />
    </div>
  );
}
