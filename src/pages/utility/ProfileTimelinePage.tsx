import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Award, CalendarPlus, CheckCircle2, Flame, GitPullRequest, Mail, MapPin, MessageSquare, Pencil, Phone, Rocket,
  Share2, Trophy, Upload, Users, CalendarDays, FileText, Image as ImageIcon, Star, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Tabs } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, type StatusBadgeProps } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { useT, type TKey } from "@/i18n";
import { EMPLOYEES } from "@/lib/mock/hr";
import { useAuthStore } from "@/store/auth.store";
import { cn, formatDate, formatNumber, formatRelativeTime } from "@/lib/utils";

type Tab = "activity" | "projects" | "team";
type ActivityKind = "released" | "commented" | "uploaded" | "completed" | "joined" | "reviewed" | "meeting" | "badge";

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

const ACTIVITY: { id: string; kind: ActivityKind; target: string; at: string; group: "today" | "yesterday" | "thisWeek" }[] = [
  { id: "a1", kind: "released", target: "v2.4.0", at: hoursAgo(1), group: "today" },
  { id: "a2", kind: "commented", target: "Billing redesign", at: hoursAgo(3), group: "today" },
  { id: "a3", kind: "uploaded", target: "Q4 Roadmap", at: hoursAgo(5), group: "today" },
  { id: "a4", kind: "reviewed", target: "adminkit/web", at: hoursAgo(26), group: "yesterday" },
  { id: "a5", kind: "completed", target: "Optimize table virtualization", at: hoursAgo(29), group: "yesterday" },
  { id: "a6", kind: "meeting", target: "Sprint 42 planning", at: hoursAgo(31), group: "yesterday" },
  { id: "a7", kind: "badge", target: "Top shipper", at: hoursAgo(70), group: "thisWeek" },
  { id: "a8", kind: "joined", target: "Platform", at: hoursAgo(96), group: "thisWeek" },
];

const KIND_STYLE: Record<ActivityKind, { icon: typeof Rocket; tone: string }> = {
  released: { icon: Rocket, tone: "bg-success text-success-foreground" },
  commented: { icon: MessageSquare, tone: "bg-info text-info-foreground" },
  uploaded: { icon: Upload, tone: "bg-violet-500 text-white" },
  completed: { icon: CheckCircle2, tone: "bg-primary text-primary-foreground" },
  joined: { icon: Users, tone: "bg-pink-500 text-white" },
  reviewed: { icon: GitPullRequest, tone: "bg-warning text-warning-foreground" },
  meeting: { icon: CalendarPlus, tone: "bg-cyan-500 text-white" },
  badge: { icon: Trophy, tone: "bg-amber-500 text-white" },
};

const PROJECTS = [
  { id: "p1", name: "Finance module", progress: 92, due: "2026-10-10", tasks: 48, status: "onTrack", members: ["e11", "e13", "e28"] },
  { id: "p2", name: "HR & payroll", progress: 74, due: "2026-10-24", tasks: 63, status: "onTrack", members: ["e12", "e30", "e31", "e16"] },
  { id: "p3", name: "Design system v3", progress: 41, due: "2026-10-15", tasks: 37, status: "atRisk", members: ["e4", "e20", "e21"] },
  { id: "p4", name: "Mobile app beta", progress: 100, due: "2026-09-20", tasks: 54, status: "done", members: ["e11", "e15"] },
] as const;

const PROJECT_TONE: Record<(typeof PROJECTS)[number]["status"], NonNullable<StatusBadgeProps["tone"]>> = {
  onTrack: "success",
  atRisk: "warning",
  done: "muted",
};

const BADGES = [
  { key: "shipper", icon: Rocket, tone: "from-emerald-400 to-emerald-600" },
  { key: "reviewer", icon: GitPullRequest, tone: "from-amber-400 to-orange-500" },
  { key: "mentor", icon: Star, tone: "from-violet-400 to-violet-600" },
  { key: "streak", icon: Flame, tone: "from-rose-400 to-red-500" },
] as const;

export default function ProfileTimelinePage() {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = React.useState<Tab>("activity");
  const name = user?.name ?? "Alice Johnson";

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="relative h-32 bg-gradient-to-r from-sidebar-from via-primary to-sidebar-to sm:h-44">
          <div aria-hidden="true" className="absolute inset-0 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
        </div>
        <CardContent className="pb-0 pt-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <Avatar name={name} src={user?.avatarUrl} size="xl" className="-mt-12 size-24 text-3xl ring-4 ring-card sm:-mt-14 sm:size-28" />
            <div className="min-w-0 flex-1 sm:pb-2">
              <h1 className="text-xl font-bold sm:text-2xl">{name}</h1>
              <p className="text-sm text-muted-foreground">{user?.title ?? "Engineering Lead"}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> {user?.location ?? "San Francisco, CA"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" /> {t("pages.profile.joined", { date: formatDate("2022-01-15", { month: "long", year: "numeric" }) })}
                </span>
              </div>
            </div>
            <div className="flex gap-2 sm:pb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
                  toast({ title: t("pages.profile.copied"), tone: "success" });
                }}
              >
                <Share2 /> {t("pages.profile.share")}
              </Button>
              <Button size="sm" onClick={() => navigate("/settings/profile")}>
                <Pencil /> {t("pages.profile.edit")}
              </Button>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 border-t sm:grid-cols-4">
            {[
              { k: "tasks", v: 1248 },
              { k: "projects", v: 18 },
              { k: "reviews", v: 342 },
              { k: "streak", v: 31 },
            ].map((s, i) => (
              <div key={s.k} className={cn("px-2 py-4 text-center", i > 0 && "sm:border-s", i % 2 === 1 && "border-s", i >= 2 && "border-t sm:border-t-0")}>
                <dd className="numeric text-xl font-bold">{formatNumber(s.v)}</dd>
                <dt className="text-xs text-muted-foreground">{t(`pages.profile.stats.${s.k}` as TKey)}</dt>
              </div>
            ))}
          </dl>
          <div className="border-t">
            <Tabs
              tabs={[
                { id: "activity", label: t("pages.profile.tabs.activity") },
                { id: "projects", label: t("pages.profile.tabs.projects") },
                { id: "team", label: t("pages.profile.tabs.team") },
              ]}
              active={tab}
              onChange={(v) => setTab(v as Tab)}
              className="border-b-0"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("pages.profile.about")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p className="leading-relaxed text-muted-foreground">{user?.bio || t("pages.profile.bio")}</p>
              <ul className="space-y-2 border-t pt-4">
                <li className="flex items-center gap-2.5">
                  <Mail className="size-4 text-muted-foreground" />
                  <span className="truncate">{user?.email ?? "alice@example.com"}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="size-4 text-muted-foreground" />
                  <span dir="ltr">{user?.phone ?? "+1 555-0101"}</span>
                </li>
              </ul>
              <div className="border-t pt-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground">{t("pages.profile.skills")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {["React", "TypeScript", "Design systems", "GraphQL", "Accessibility", "Mentoring"].map((s) => (
                    <span key={s} className="rounded-full border bg-muted/40 px-2.5 py-0.5 text-xs font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Award className="size-4" /> {t("pages.profile.badges")}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-4 gap-2 xl:grid-cols-2">
              {BADGES.map((b) => (
                <div key={b.key} className="flex flex-col items-center gap-1.5 rounded-lg p-2 text-center">
                  <span className={cn("flex size-11 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-sm", b.tone)}>
                    <b.icon className="size-5" />
                  </span>
                  <span className="text-[11px] font-medium leading-tight">{t(`pages.profile.badgeNames.${b.key}`)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 xl:col-span-2">
          {tab === "activity" && <ActivityFeed name={name} />}
          {tab === "projects" && <ProjectsGrid />}
          {tab === "team" && <TeamGrid />}
        </div>
      </div>
    </div>
  );
}

function ActivityFeed({ name }: { name: string }) {
  const t = useT();
  const first = name.split(" ")[0];
  const groups = (["today", "yesterday", "thisWeek"] as const).map((g) => ({ g, items: ACTIVITY.filter((a) => a.group === g) }));

  return (
    <Card>
      <CardContent className="space-y-6 pt-6">
        {groups.map(({ g, items }) => (
          <section key={g}>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t(`pages.profile.activity.${g}`)}</h3>
            <ol className="relative space-y-6 before:absolute before:inset-y-2 before:start-4 before:w-px before:bg-border">
              {items.map((a) => {
                const { icon: Icon, tone } = KIND_STYLE[a.kind];
                return (
                  <li key={a.id} className="relative flex gap-4">
                    <span className={cn("relative z-[1] flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card", tone)}>
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1 pt-1">
                      <p className="text-sm">
                        <span className="font-semibold">{first}</span>{" "}
                        <Sentence template={t(`pages.profile.activity.items.${a.kind}`, { name: SLOT })} target={a.target} />
                      </p>
                      <time dateTime={a.at} className="text-xs text-muted-foreground">
                        {formatRelativeTime(a.at)}
                      </time>
                      <ActivityDetail kind={a.kind} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </CardContent>
    </Card>
  );
}

const SLOT = "\u0000";

/** Renders a translated sentence with `{name}` emphasised, whatever its position in the language. */
function Sentence({ template, target }: { template: string; target: string }) {
  const [before, after = ""] = template.split(SLOT);
  return (
    <>
      <span className="text-muted-foreground">{before}</span>
      <span className="font-medium">{target}</span>
      <span className="text-muted-foreground">{after}</span>
    </>
  );
}

/** Rich preview under some activity entries. */
function ActivityDetail({ kind }: { kind: ActivityKind }) {
  if (kind === "commented")
    return (
      <blockquote className="mt-2 rounded-lg border-s-2 border-info/60 bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
        Love the new invoice layout — can we also show the payment terms under the due date?
      </blockquote>
    );
  if (kind === "uploaded")
    return (
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { name: "roadmap-q4.pdf", size: "2.4 MB", icon: FileText, tone: "bg-destructive/10 text-destructive" },
          { name: "timeline.png", size: "860 KB", icon: ImageIcon, tone: "bg-info/10 text-info" },
          { name: "okrs.xlsx", size: "112 KB", icon: FileText, tone: "bg-success/10 text-success" },
        ].map((f) => (
          <div key={f.name} className="flex items-center gap-2 rounded-lg border p-2">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-md", f.tone)}>
              <f.icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{f.name}</p>
              <p className="text-[11px] text-muted-foreground">{f.size}</p>
            </div>
          </div>
        ))}
      </div>
    );
  if (kind === "released")
    return (
      <div className="mt-2 rounded-lg border bg-success/5 p-3 text-xs">
        <p className="flex items-center gap-1.5 font-semibold text-success">
          <Sparkles className="size-3.5" /> v2.4.0
        </p>
        <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-muted-foreground">
          <li>Finance &amp; HR modules</li>
          <li>Calendar week, day and agenda views</li>
          <li>Notification center</li>
        </ul>
      </div>
    );
  if (kind === "joined")
    return (
      <div className="mt-2 flex -space-x-2 rtl:space-x-reverse">
        {EMPLOYEES.slice(9, 15).map((e) => (
          <Avatar key={e.id} name={e.name} size="sm" className="ring-2 ring-card" />
        ))}
      </div>
    );
  return null;
}

function ProjectsGrid() {
  const t = useT();
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {PROJECTS.map((p) => (
        <Card key={p.id}>
          <CardContent className="space-y-4 pt-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{t("pages.profile.projects.tasks", { count: p.tasks })}</p>
              </div>
              <StatusBadge tone={PROJECT_TONE[p.status]}>{t(`pages.profile.projects.status.${p.status}`)}</StatusBadge>
            </div>
            <div>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-muted-foreground">{t("pages.profile.projects.progress")}</span>
                <span className="numeric font-semibold">{formatNumber(p.progress / 100, { style: "percent" })}</span>
              </div>
              <Progress value={p.progress} size="sm" indicatorClassName={p.status === "atRisk" ? "bg-warning" : undefined} />
            </div>
            <div className="flex items-center justify-between border-t pt-3">
              <div className="flex -space-x-2 rtl:space-x-reverse">
                {p.members.map((id) => {
                  const e = EMPLOYEES.find((x) => x.id === id);
                  return <Avatar key={id} name={e?.name} size="xs" className="ring-2 ring-card" />;
                })}
              </div>
              <span className="text-xs text-muted-foreground">
                {t("pages.profile.projects.due", { date: formatDate(p.due, { month: "short", day: "numeric" }) })}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TeamGrid() {
  const t = useT();
  const team = EMPLOYEES.filter((e) => e.departmentId === "eng" && e.status !== "terminated");
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {team.map((e) => (
        <Card key={e.id}>
          <CardContent className="flex flex-col items-center pt-6 text-center">
            <Avatar name={e.name} size="lg" />
            <p className="mt-3 font-semibold">{e.name}</p>
            <p className="text-xs text-muted-foreground">{e.title}</p>
            <Link to={`/hr/employees/${e.id}`} className="mt-3 text-xs font-medium text-primary hover:underline">
              {t("pages.profile.team.viewProfile")}
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
