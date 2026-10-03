import * as React from "react";
import {
  Activity,
  CloudOff,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  PackageCheck,
  RotateCw,
  SearchX,
  Settings,
  Truck,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Stepper } from "@/components/ui/stepper";
import { Timeline } from "@/components/ui/timeline";
import { Accordion } from "@/components/ui/accordion";
import { EmptyState } from "@/components/ui/empty-state";
import { useT, type TKey } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { ApiName, DemoLabel, Showcase, ShowcasePage } from "./showcase";

type TabId = "overview" | "activity" | "settings";

export default function NavigationPage() {
  const t = useT();
  const [tab, setTab] = React.useState<TabId>("overview");
  const [pill, setPill] = React.useState<TabId>("activity");
  const [step, setStep] = React.useState(1);

  const sections = [
    { id: "tabs", title: t("uiKit.navigation.tabs.title") },
    { id: "breadcrumb", title: t("uiKit.navigation.breadcrumb.title") },
    { id: "stepper", title: t("uiKit.navigation.stepper.title") },
    { id: "timeline", title: t("uiKit.navigation.timeline.title") },
    { id: "accordion", title: t("uiKit.navigation.accordion.title") },
    { id: "empty", title: t("uiKit.navigation.empty.title") },
  ];

  const tabItems = (withBadges: boolean) =>
    (
      [
        { id: "overview", icon: <LayoutDashboard /> },
        {
          id: "activity",
          icon: <Activity />,
          badge: withBadges ? (
            <span className="rounded-full bg-primary/15 px-1.5 text-xs text-primary">3</span>
          ) : undefined,
        },
        { id: "settings", icon: <Settings /> },
      ] as const
    ).map((x) => ({ ...x, label: t(`uiKit.navigation.tabLabels.${x.id}`) }));

  const steps = (["account", "company", "plan", "done"] as const).map((k) => ({
    id: k,
    label: t(`uiKit.navigation.steps.${k}`),
    description: t(`uiKit.navigation.steps.${k}Desc` as TKey),
  }));

  const ago = (h: number) =>
    formatDate(new Date(Date.now() - h * 3_600_000), {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <ShowcasePage
      title={t("uiKit.navigation.title")}
      description={t("uiKit.navigation.description")}
      sections={sections}
    >
      <Showcase
        id="tabs"
        title={t("uiKit.navigation.tabs.title")}
        description={t("uiKit.navigation.tabs.description")}
        className="space-y-6"
        code={`
import { Tabs } from "@/components/ui/tabs";

<Tabs tabs={[{ id: "overview", label: "Overview" }, { id: "activity", label: "Activity", badge: 3 }]}
      active={tab} onChange={setTab} variant="pills" />`}
      >
        <div>
          <DemoLabel>
            <ApiName>variant="default"</ApiName>
          </DemoLabel>
          <Tabs tabs={tabItems(true)} active={tab} onChange={(v) => setTab(v as TabId)} />
          <p className="mt-4 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            {t("uiKit.navigation.tabContent", { tab: t(`uiKit.navigation.tabLabels.${tab}`) })}
          </p>
        </div>
        <div>
          <DemoLabel>
            <ApiName>variant="pills"</ApiName>
          </DemoLabel>
          <Tabs
            variant="pills"
            className="w-fit"
            tabs={tabItems(false)}
            active={pill}
            onChange={(v) => setPill(v as TabId)}
          />
        </div>
      </Showcase>

      <Showcase
        id="breadcrumb"
        title={t("uiKit.navigation.breadcrumb.title")}
        description={t("uiKit.navigation.breadcrumb.description")}
        code={`
import { Breadcrumb } from "@/components/ui/breadcrumb";

<Breadcrumb items={[{ label: "Products", href: "/products" }, { label: "Edit product" }]} />`}
      >
        <Breadcrumb
          items={[
            { label: t("uiKit.navigation.crumbs.products"), href: "/products" },
            { label: t("uiKit.navigation.crumbs.edit") },
          ]}
        />
      </Showcase>

      <Showcase
        id="stepper"
        title={t("uiKit.navigation.stepper.title")}
        description={t("uiKit.navigation.stepper.description")}
        className="space-y-6"
        code={`
import { Stepper } from "@/components/ui/stepper";

<Stepper steps={[{ id: "account", label: "Account", description: "Your details" }, …]} activeStep={1} />`}
      >
        <Stepper steps={steps} activeStep={step} />
        <div className="flex justify-between gap-2 border-t pt-4">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            {t("uiKit.navigation.back")}
          </Button>
          {step < steps.length ? (
            <Button onClick={() => setStep((s) => s + 1)}>{t("uiKit.navigation.next")}</Button>
          ) : (
            <Button variant="secondary" onClick={() => setStep(0)}>
              <RotateCw /> {t("uiKit.navigation.restart")}
            </Button>
          )}
        </div>
      </Showcase>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Showcase
          id="timeline"
          title={t("uiKit.navigation.timeline.title")}
          description={t("uiKit.navigation.timeline.description")}
          code={`
import { Timeline } from "@/components/ui/timeline";

<Timeline entries={[{ id: "1", title: "Shipped", timestamp: "Oct 2, 9:41 AM", tone: "success", icon: <Truck /> }, …]} />`}
        >
          <Timeline
            entries={[
              {
                id: "delayed",
                title: t("uiKit.navigation.events.delayed"),
                description: "DHL · Memphis hub",
                timestamp: ago(2),
                tone: "warning",
              },
              {
                id: "shipped",
                title: t("uiKit.navigation.events.shipped"),
                timestamp: ago(20),
                icon: <Truck />,
              },
              {
                id: "packed",
                title: t("uiKit.navigation.events.packed"),
                timestamp: ago(30),
                icon: <PackageCheck />,
              },
              {
                id: "paid",
                title: t("uiKit.navigation.events.paid"),
                timestamp: ago(48),
                tone: "success",
              },
              {
                id: "created",
                title: t("uiKit.navigation.events.created"),
                timestamp: ago(49),
                tone: "info",
              },
            ]}
          />
        </Showcase>

        <Showcase
          id="accordion"
          title={t("uiKit.navigation.accordion.title")}
          description={t("uiKit.navigation.accordion.description")}
          code={`
import { Accordion } from "@/components/ui/accordion";

<Accordion multiple defaultOpen={["one"]} items={[{ id: "one", title: "…", content: "…" }]} />`}
        >
          <Accordion
            multiple
            defaultOpen={["one"]}
            items={(["one", "two", "three"] as const).map((k) => ({
              id: k,
              title: t(`uiKit.navigation.accordionItems.${k}`),
              content: t(`uiKit.navigation.accordionItems.${k}Body` as TKey),
            }))}
          />
        </Showcase>
      </div>

      <Showcase
        id="empty"
        title={t("uiKit.navigation.empty.title")}
        description={t("uiKit.navigation.empty.description")}
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
        code={`
import { EmptyState } from "@/components/ui/empty-state";

<EmptyState icon={<FolderOpen />} title="No files yet" description="Upload documents to share them."
            action={<Button size="sm"><Upload /> Upload files</Button>} />`}
      >
        {[
          { icon: <Inbox />, key: "inbox" },
          { icon: <SearchX />, key: "search" },
          {
            icon: <FolderOpen />,
            key: "files",
            action: (
              <Button size="sm">
                <Upload /> {t("uiKit.navigation.emptySamples.upload")}
              </Button>
            ),
          },
          {
            icon: <CloudOff />,
            key: "error",
            action: (
              <Button size="sm" variant="outline">
                <RotateCw /> {t("uiKit.navigation.emptySamples.retry")}
              </Button>
            ),
          },
        ].map((e) => (
          <div key={e.key} className="rounded-xl border border-dashed">
            <EmptyState
              icon={e.icon}
              title={t(`uiKit.navigation.emptySamples.${e.key}Title` as TKey)}
              description={t(`uiKit.navigation.emptySamples.${e.key}Body` as TKey)}
              action={e.action}
            />
          </div>
        ))}
      </Showcase>
    </ShowcasePage>
  );
}
