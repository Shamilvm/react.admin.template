import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Briefcase, Building2, CalendarDays, Download, FileText, HeartPulse, Mail, MapPin, MessageSquare, Phone,
  Upload, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs } from "@/components/ui/tabs";
import { DescriptionList } from "@/components/ui/description-list";
import { Progress } from "@/components/ui/progress";
import { Timeline } from "@/components/ui/timeline";
import { PageSpinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { formatBytes } from "@/components/fields";
import { useEmployee, useLeaveBalances, useLeaveRequests } from "@/hooks/use-hr";
import { useT, type TKey } from "@/i18n";
import { EMPLOYEES, employeeById, type Employee } from "@/lib/mock/hr";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import {
  departmentAccent, departmentName, employeeStatusLabel, employeeTone, employmentTypeLabel, leaveColor,
  leaveStatusLabel, leaveTone, leaveTypeLabel, localDate, tenure, workModeLabel,
} from "./hr-labels";

type Tab = "overview" | "job" | "documents" | "timeOff";

export default function EmployeeProfilePage() {
  const { id = "" } = useParams<{ id: string }>();
  const t = useT();
  const navigate = useNavigate();
  const { data: employee, isLoading } = useEmployee(id);
  const [tab, setTab] = React.useState<Tab>("overview");

  if (isLoading) return <PageSpinner />;

  if (!employee) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/hr/employees")}>
          <ArrowLeft className="size-4" /> {t("hr.profile.back")}
        </Button>
        <div className="rounded-lg border p-8 text-center sm:p-12">
          <p className="text-base font-semibold">{t("hr.profile.notFoundTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("hr.profile.notFoundBody")}</p>
        </div>
      </div>
    );
  }

  const manager = employeeById(employee.managerId);

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/hr/employees")}>
        <ArrowLeft className="size-4" /> {t("hr.profile.back")}
      </Button>

      <Card className="overflow-hidden">
        <div className={cn("h-24 bg-gradient-to-r from-primary/80 to-primary/30 sm:h-32")} />
        <CardContent className="relative pb-5 pt-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <Avatar name={employee.name} size="xl" className="-mt-10 size-20 text-2xl ring-4 ring-card sm:-mt-12 sm:size-24" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold sm:text-2xl">{employee.name}</h1>
                <StatusBadge tone={employeeTone[employee.status]}>{employeeStatusLabel(employee.status)}</StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">{employee.title}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5" /> {departmentName(employee.departmentId)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> {employee.location}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">{employee.employeeNo}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <a href={`mailto:${employee.email}`} className="inline-flex">
                <Button variant="outline" size="sm" tabIndex={-1}>
                  <Mail /> {t("hr.profile.email")}
                </Button>
              </a>
              <Button size="sm" onClick={() => navigate("/chat")}>
                <MessageSquare /> {t("hr.profile.message")}
              </Button>
            </div>
          </div>
        </CardContent>
        <div className="border-t px-4 sm:px-6">
          <Tabs
            tabs={[
              { id: "overview", label: t("hr.profile.tabs.overview") },
              { id: "job", label: t("hr.profile.tabs.job") },
              { id: "documents", label: t("hr.profile.tabs.documents") },
              { id: "timeOff", label: t("hr.profile.tabs.timeOff") },
            ]}
            active={tab}
            onChange={(v) => setTab(v as Tab)}
            className="border-b-0"
          />
        </div>
      </Card>

      {tab === "overview" && <OverviewTab employee={employee} manager={manager} />}
      {tab === "job" && <JobTab employee={employee} manager={manager} />}
      {tab === "documents" && <DocumentsTab employee={employee} />}
      {tab === "timeOff" && <TimeOffTab employee={employee} />}
    </div>
  );
}

function PersonRow({ person }: { person: Employee }) {
  return (
    <Link to={`/hr/employees/${person.id}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-accent">
      <Avatar name={person.name} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{person.name}</p>
        <p className="truncate text-xs text-muted-foreground">{person.title}</p>
      </div>
    </Link>
  );
}

function OverviewTab({ employee, manager }: { employee: Employee; manager?: Employee }) {
  const t = useT();
  const reports = EMPLOYEES.filter((e) => e.managerId === employee.id);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("hr.profile.about")}</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList
              columns={2}
              items={[
                { term: t("hr.profile.fields.employeeNo"), detail: <span className="font-mono">{employee.employeeNo}</span> },
                { term: t("hr.profile.fields.email"), detail: employee.email },
                { term: t("hr.profile.fields.phone"), detail: <span dir="ltr">{employee.phone}</span> },
                { term: t("hr.profile.fields.birthday"), detail: formatDate(localDate(employee.birthday), { month: "long", day: "numeric" }) },
                { term: t("hr.profile.fields.location"), detail: employee.location },
                { term: t("hr.profile.fields.address"), detail: employee.address },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <HeartPulse className="size-4 text-destructive" /> {t("hr.profile.emergency")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Avatar name={employee.emergencyContact.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{employee.emergencyContact.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t(`hr.relation.${employee.emergencyContact.relation}` as TKey)}
                </p>
              </div>
              <a
                href={`tel:${employee.emergencyContact.phone}`}
                dir="ltr"
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                <Phone className="size-3.5" /> {employee.emergencyContact.phone}
              </a>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("hr.profile.skills")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {employee.skills.map((s) => (
              <span key={s} className="rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium">
                {s}
              </span>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Users className="size-4" /> {t("hr.profile.team")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {manager && (
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">{t("hr.profile.reportsTo")}</p>
              <PersonRow person={manager} />
            </div>
          )}
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              {t("hr.profile.directReports", { count: reports.length })}
            </p>
            <div className="space-y-0.5">
              {reports.map((r) => (
                <PersonRow key={r.id} person={r} />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function JobTab({ employee, manager }: { employee: Employee; manager?: Employee }) {
  const t = useT();
  const { years, months } = tenure(employee.hireDate);
  const tenureLabel = [
    years > 0 ? t("hr.profile.tenure.years", { count: years }) : "",
    months > 0 || years === 0 ? t("hr.profile.tenure.months", { count: months }) : "",
  ]
    .filter(Boolean)
    .join(" ");
  const hireYear = Number(employee.hireDate.slice(0, 4));
  const SENIOR = /^Senior /;
  const promoted = years >= 2 && SENIOR.test(employee.title);
  const startTitle = promoted ? employee.title.replace(SENIOR, "") : employee.title;

  const history = [
    ...(promoted
      ? [{ id: "promo", title: t("hr.profile.events.promoted", { title: employee.title }), timestamp: formatDate(`${hireYear + 2}-03-01`), tone: "success" as const }]
      : []),
    ...(years >= 1
      ? [
          { id: "raise", title: t("hr.profile.events.raise", { percent: "6%" }), timestamp: formatDate(`${hireYear + 1}-04-01`), tone: "info" as const },
          { id: "review", title: t("hr.profile.events.review"), timestamp: formatDate(`${hireYear + 1}-01-15`) },
        ]
      : []),
    { id: "joined", title: t("hr.profile.events.joined", { title: startTitle }), timestamp: formatDate(employee.hireDate), tone: "default" as const },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Briefcase className="size-4" /> {t("hr.profile.employment")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList
              columns={2}
              items={[
                { term: t("hr.profile.fields.title"), detail: employee.title },
                {
                  term: t("hr.profile.fields.department"),
                  detail: (
                    <span className="inline-flex items-center gap-1.5">
                      <span className={cn("size-2 rounded-full", departmentAccent[employee.departmentId])} />
                      {departmentName(employee.departmentId)}
                    </span>
                  ),
                },
                {
                  term: t("hr.profile.fields.manager"),
                  detail: manager ? (
                    <Link to={`/hr/employees/${manager.id}`} className="text-primary hover:underline">
                      {manager.name}
                    </Link>
                  ) : (
                    "—"
                  ),
                },
                { term: t("hr.profile.fields.type"), detail: employmentTypeLabel(employee.employmentType) },
                { term: t("hr.profile.fields.workMode"), detail: workModeLabel(employee.workMode) },
                { term: t("hr.profile.fields.hireDate"), detail: formatDate(employee.hireDate, { dateStyle: "long" }) },
                { term: t("hr.profile.fields.tenure"), detail: tenureLabel },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">{t("hr.profile.compensation")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-primary/10 p-4">
                <p className="text-xs text-muted-foreground">{t("hr.profile.fields.salary")}</p>
                <p className="numeric mt-1 text-xl font-bold text-primary">{formatCurrency(employee.salary)}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground">{t("hr.profile.fields.payFrequency")}</p>
                <p className="mt-1 font-semibold">{t("hr.profile.fields.monthly")}</p>
                <p className="numeric text-xs text-muted-foreground">{formatCurrency(employee.salary / 12)}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground">{t("hr.profile.fields.nextReview")}</p>
                <p className="mt-1 font-semibold">{formatDate("2027-01-15", { dateStyle: "medium" })}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <CalendarDays className="size-4" /> {t("hr.profile.history")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Timeline entries={history} />
        </CardContent>
      </Card>
    </div>
  );
}

const DOCUMENTS = [
  { key: "contract", size: 248_000, type: "PDF" },
  { key: "offer", size: 132_000, type: "PDF" },
  { key: "nda", size: 96_000, type: "PDF" },
  { key: "id", size: 1_840_000, type: "JPG" },
  { key: "handbook", size: 54_000, type: "PDF" },
  { key: "tax", size: 188_000, type: "PDF" },
] as const;

function DocumentsTab({ employee }: { employee: Employee }) {
  const t = useT();
  const { toast } = useToast();

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <div>
          <CardTitle className="text-base font-semibold">{t("hr.profile.documents.title")}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{t("hr.profile.documents.subtitle")}</p>
        </div>
        <Button size="sm" variant="outline">
          <Upload /> {t("hr.profile.documents.upload")}
        </Button>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {DOCUMENTS.map((doc, i) => {
            const name = t(`hr.profile.documents.files.${doc.key}`);
            return (
              <li key={doc.key} className="flex items-center gap-3 rounded-lg border p-3">
                <span
                  className={cn(
                    "flex size-10 shrink-0 flex-col items-center justify-center rounded-lg text-[10px] font-bold",
                    doc.type === "PDF" ? "bg-destructive/10 text-destructive" : "bg-info/10 text-info",
                  )}
                >
                  <FileText className="size-4" />
                  {doc.type}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {t("hr.profile.documents.uploaded", {
                      date: formatDate(new Date(localDate(employee.hireDate).getTime() + i * 86_400_000 * 2)),
                      size: formatBytes(doc.size),
                    })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("common.actions.download")}
                  onClick={() => toast({ title: t("common.actions.download"), description: name })}
                >
                  <Download />
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function TimeOffTab({ employee }: { employee: Employee }) {
  const t = useT();
  const { data: balances = [] } = useLeaveBalances();
  const { data: requests = [] } = useLeaveRequests();
  const mine = requests.filter((r) => r.employeeId === employee.id);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("hr.profile.timeOff.balances")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {balances.map((b) => (
            <div key={b.type}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <span className={cn("size-2 rounded-full", leaveColor[b.type])} />
                  {leaveTypeLabel(b.type)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("hr.profile.timeOff.remaining", { count: b.entitled - b.used - b.pending })}
                </span>
              </div>
              <Progress value={((b.used + b.pending) / b.entitled) * 100} size="sm" indicatorClassName={leaveColor[b.type]} />
              <p className="mt-1 text-xs text-muted-foreground">
                {t("hr.profile.timeOff.usedOf", { used: b.used, total: b.entitled })}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("hr.profile.timeOff.requests")}</CardTitle>
        </CardHeader>
        <CardContent>
          {mine.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">{t("hr.profile.timeOff.none")}</p>
          ) : (
            <ul className="divide-y">
              {mine.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className={cn("h-10 w-1 shrink-0 rounded-full", leaveColor[r.type])} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{leaveTypeLabel(r.type)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatDate(localDate(r.start))} – {formatDate(localDate(r.end))} · {r.reason}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{t("hr.leave.days", { count: r.days })}</span>
                  <StatusBadge tone={leaveTone[r.status]}>{leaveStatusLabel(r.status)}</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
