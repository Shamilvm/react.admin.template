import * as React from "react";
import {
  Archive, Bold, Copy, Download, Italic, Pencil, Plus, Settings, Trash2, Underline,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Alert } from "@/components/ui/alert";
import { Tooltip } from "@/components/ui/tooltip";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Progress, ProgressCircle } from "@/components/ui/progress";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/utils";
import { ApiName, DemoLabel, Showcase, ShowcasePage } from "./showcase";

const BUTTON_VARIANTS = ["default", "secondary", "outline", "ghost", "link", "destructive", "success", "warning"] as const;
const BUTTON_SIZES = ["sm", "default", "lg", "xl"] as const;
const BADGE_VARIANTS = ["default", "secondary", "outline", "success", "warning", "destructive", "info", "muted"] as const;
const TONES = ["success", "warning", "destructive", "info", "muted", "default"] as const;
const PEOPLE = ["Olivia Carter", "Daniel Brooks", "Priya Nair", "Mateo Rossi", "Hannah Kim", "Marcus Johnson", "Grace Liu"];

export default function ElementsPage() {
  const t = useT();
  const [loading, setLoading] = React.useState(false);
  const [dismissed, setDismissed] = React.useState<string[]>([]);
  const [progress, setProgress] = React.useState(64);

  const sections = [
    { id: "buttons", title: t("uiKit.elements.buttons.title") },
    { id: "badges", title: t("uiKit.elements.badges.title") },
    { id: "avatars", title: t("uiKit.elements.avatars.title") },
    { id: "alerts", title: t("uiKit.elements.alerts.title") },
    { id: "tooltips", title: t("uiKit.elements.tooltips.title") },
    { id: "loaders", title: t("uiKit.elements.loaders.title") },
  ];

  const alerts = [
    { id: "info", variant: "info" as const, title: t("uiKit.elements.alertSamples.infoTitle"), body: t("uiKit.elements.alertSamples.info") },
    { id: "success", variant: "success" as const, title: t("uiKit.elements.alertSamples.successTitle"), body: t("uiKit.elements.alertSamples.success") },
    { id: "warning", variant: "warning" as const, title: t("uiKit.elements.alertSamples.warningTitle"), body: t("uiKit.elements.alertSamples.warning") },
    { id: "error", variant: "destructive" as const, title: t("uiKit.elements.alertSamples.errorTitle"), body: t("uiKit.elements.alertSamples.error") },
    { id: "default", variant: "default" as const, title: undefined, body: t("uiKit.elements.alertSamples.neutral") },
  ];

  return (
    <ShowcasePage title={t("uiKit.elements.title")} description={t("uiKit.elements.description")} sections={sections}>
      <Showcase
        id="buttons"
        title={t("uiKit.elements.buttons.title")}
        description={t("uiKit.elements.buttons.description")}
        className="space-y-6"
        code={`
import { Button } from "@/components/ui/button";

<Button>Save</Button>
<Button variant="outline" size="sm"><Download /> Download</Button>
<Button variant="destructive" loading={saving}>Delete</Button>
<Button variant="ghost" size="icon" aria-label="Settings"><Settings /></Button>`}
      >
        <div>
          <DemoLabel>{t("uiKit.elements.variants")}</DemoLabel>
          <div className="flex flex-wrap gap-3">
            {BUTTON_VARIANTS.map((v) => (
              <div key={v} className="flex flex-col items-center gap-1.5">
                <Button variant={v}>{t("uiKit.elements.save")}</Button>
                <ApiName>{v}</ApiName>
              </div>
            ))}
          </div>
        </div>
        <div>
          <DemoLabel>{t("uiKit.elements.sizes")}</DemoLabel>
          <div className="flex flex-wrap items-end gap-3">
            {BUTTON_SIZES.map((s) => (
              <div key={s} className="flex flex-col items-center gap-1.5">
                <Button size={s}>{t("uiKit.elements.save")}</Button>
                <ApiName>{s}</ApiName>
              </div>
            ))}
            <div className="flex flex-col items-center gap-1.5">
              <Button size="icon" aria-label="Settings">
                <Settings />
              </Button>
              <ApiName>icon</ApiName>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Button size="icon-sm" variant="outline" aria-label="Add">
                <Plus />
              </Button>
              <ApiName>icon-sm</ApiName>
            </div>
          </div>
        </div>
        <div>
          <DemoLabel>{t("uiKit.elements.states")}</DemoLabel>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              loading={loading}
              onClick={() => {
                setLoading(true);
                window.setTimeout(() => setLoading(false), 1500);
              }}
            >
              {loading ? t("uiKit.elements.loading") : t("uiKit.elements.save")}
            </Button>
            <Button disabled>{t("uiKit.elements.disabled")}</Button>
            <Button variant="outline">
              <Download /> {t("uiKit.elements.withIcon")}
            </Button>
            <Button variant="secondary">
              {t("uiKit.elements.withIcon")} <Download />
            </Button>
            <div className="inline-flex rounded-md shadow-sm" role="group" aria-label={t("uiKit.elements.group")}>
              {[Bold, Italic, Underline].map((Icon, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="icon"
                  className="rounded-none border-s-0 first:rounded-s-md first:border-s last:rounded-e-md"
                  aria-label={["Bold", "Italic", "Underline"][i]}
                >
                  <Icon />
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Showcase>

      <Showcase
        id="badges"
        title={t("uiKit.elements.badges.title")}
        description={t("uiKit.elements.badges.description")}
        className="space-y-6"
        code={`
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";

<Badge variant="success">Paid</Badge>
<StatusBadge tone="warning">Pending</StatusBadge>`}
      >
        <div>
          <DemoLabel>Badge</DemoLabel>
          <div className="flex flex-wrap gap-2">
            {BADGE_VARIANTS.map((v) => (
              <Badge key={v} variant={v}>
                {v}
              </Badge>
            ))}
          </div>
        </div>
        <div>
          <DemoLabel>{t("uiKit.elements.statusBadges")}</DemoLabel>
          <div className="flex flex-wrap gap-2">
            {TONES.map((tone) => (
              <StatusBadge key={tone} tone={tone}>
                {tone}
              </StatusBadge>
            ))}
            <StatusBadge tone="info" dot={false}>
              dot=false
            </StatusBadge>
          </div>
        </div>
      </Showcase>

      <Showcase
        id="avatars"
        title={t("uiKit.elements.avatars.title")}
        description={t("uiKit.elements.avatars.description")}
        className="flex flex-wrap items-center gap-8"
        code={`
import { Avatar } from "@/components/ui/avatar";

<Avatar name="Olivia Carter" size="lg" />
<Avatar src={user.avatarUrl} name={user.name} />`}
      >
        <div className="flex items-end gap-3">
          {(["xs", "sm", "md", "lg", "xl"] as const).map((s, i) => (
            <div key={s} className="flex flex-col items-center gap-1.5">
              <Avatar name={PEOPLE[i]} size={s} />
              <ApiName>{s}</ApiName>
            </div>
          ))}
        </div>
        <Separator orientation="vertical" className="hidden h-12 sm:block" />
        <div className="flex -space-x-2 rtl:space-x-reverse">
          {PEOPLE.slice(0, 5).map((p) => (
            <Avatar key={p} name={p} size="md" className="ring-2 ring-card" />
          ))}
          <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-semibold ring-2 ring-card">+12</span>
        </div>
        <Separator orientation="vertical" className="hidden h-12 sm:block" />
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar name="Grace Liu" size="lg" />
            <span className="absolute bottom-0 end-0 size-3 rounded-full bg-success ring-2 ring-card" aria-label={t("uiKit.elements.online")} />
          </div>
          <div>
            <p className="text-sm font-medium">Grace Liu</p>
            <p className="text-xs text-success">{t("uiKit.elements.online")}</p>
          </div>
        </div>
      </Showcase>

      <Showcase
        id="alerts"
        title={t("uiKit.elements.alerts.title")}
        description={t("uiKit.elements.alerts.description")}
        className="space-y-3"
        code={`
import { Alert } from "@/components/ui/alert";

<Alert variant="success" title="Payment received" onDismiss={close}>
  Invoice INV-2026-0146 was paid in full.
</Alert>`}
      >
        {alerts
          .filter((a) => !dismissed.includes(a.id))
          .map((a) => (
            <Alert key={a.id} variant={a.variant} title={a.title} onDismiss={() => setDismissed((d) => [...d, a.id])}>
              {a.body}
            </Alert>
          ))}
        {dismissed.length > 0 && (
          <Button variant="link" size="sm" className="px-0" onClick={() => setDismissed([])}>
            {t("uiKit.elements.alertSamples.restore")}
          </Button>
        )}
      </Showcase>

      <Showcase
        id="tooltips"
        title={t("uiKit.elements.tooltips.title")}
        description={t("uiKit.elements.tooltips.description")}
        className="flex flex-wrap items-center gap-4"
        code={`
import { Tooltip } from "@/components/ui/tooltip";
import { DropdownMenu } from "@/components/ui/dropdown-menu";

<Tooltip content="Copy link" side="top"><Button size="icon">…</Button></Tooltip>
<DropdownMenu trigger="Actions" items={[{ label: "Edit", onClick }, { separator: true }, { label: "Delete", tone: "destructive" }]} />`}
      >
        {(["top", "bottom", "left", "right"] as const).map((side) => (
          <Tooltip key={side} content={t("uiKit.elements.tooltipText", { side })} side={side}>
            <Button variant="outline" size="sm">
              {side}
            </Button>
          </Tooltip>
        ))}
        <Separator orientation="vertical" className="hidden h-8 sm:block" />
        <DropdownMenu
          trigger={t("uiKit.elements.menu")}
          items={[
            { label: t("uiKit.elements.menuItems.edit"), icon: <Pencil /> },
            { label: t("uiKit.elements.menuItems.duplicate"), icon: <Copy /> },
            { label: t("uiKit.elements.menuItems.archive"), icon: <Archive /> },
            { separator: true },
            { label: t("uiKit.elements.menuItems.delete"), icon: <Trash2 />, tone: "destructive" },
          ]}
        />
      </Showcase>

      <Showcase
        id="loaders"
        title={t("uiKit.elements.loaders.title")}
        description={t("uiKit.elements.loaders.description")}
        className="grid grid-cols-1 gap-8 md:grid-cols-2"
        code={`
import { Progress, ProgressCircle } from "@/components/ui/progress";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

<Progress value={64} showValue label="Upload" />
<ProgressCircle value={72}>72%</ProgressCircle>
<Skeleton className="h-10 w-10 rounded-full" />`}
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <Spinner className="size-4" />
            <Spinner className="size-6 text-primary" />
            <Spinner className="size-8 text-info" />
          </div>
          <Progress value={progress} label={t("common.actions.upload")} showValue />
          <Progress value={progress} size="sm" indicatorClassName="bg-success" />
          <Progress value={progress} size="lg" indicatorClassName="bg-warning" />
          <div className="flex items-center gap-4">
            {[25, 50, 75, 100].map((v) => (
              <ProgressCircle key={v} value={(progress / 100) * v} size={56}>
                <span className="text-xs font-semibold">{formatNumber(Math.round((progress / 100) * v))}</span>
              </ProgressCircle>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Progress"
            className="w-full accent-[hsl(var(--primary))]"
          />
        </div>
        <div className="space-y-4 rounded-xl border p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <SkeletonText lines={3} />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </Showcase>
    </ShowcasePage>
  );
}
