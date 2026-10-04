import * as React from "react";
import { Info } from "lucide-react";
import {
  TransferList,
  createLocalFetch,
  inValues,
  type FilterConfig,
  type TransferItem,
} from "@/components/ui/transfer-list";
import { LOCALES, useI18n, type TKey } from "@/i18n";
import { Showcase, ShowcasePage } from "./showcase";

const COUNTRY_CODES = ["AE", "SA", "QA", "KW", "BH", "OM", "EG", "JO", "GB", "DE", "FR", "ES", "IT", "NL", "US", "CA", "IN", "SG", "JP", "AU"];

const MODULES = ["users", "products", "orders", "invoices", "expenses", "employees", "payroll", "reports"] as const;
const ACTIONS = ["view", "create", "edit", "delete", "export", "approve"] as const;

interface DemoProduct {
  id: string;
  name: string;
  category: string;
  status: "active" | "draft" | "archived";
  stock: number;
}

const CATEGORIES = ["Electronics", "Furniture", "Storage", "Accessories"];
const PRODUCTS: DemoProduct[] = [
  ["Pro Headphones X1", 0, "active", 142], ["Ergonomic Office Chair", 1, "active", 38], ["Smart Watch Ultra", 0, "active", 215],
  ["Mechanical Keyboard TKL", 0, "draft", 0], ["Standing Desk Pro", 1, "active", 22], ["4K Webcam Studio", 0, "active", 88],
  ["Portable SSD 2TB", 2, "active", 304], ["LED Desk Lamp Pro", 3, "archived", 0], ["Wireless Charging Pad", 3, "active", 410],
  ["Monitor Arm Dual", 1, "active", 64], ["NAS Drive 8TB", 2, "draft", 12], ["USB-C Hub 9-in-1", 3, "active", 0],
  ["Noise Machine Mini", 0, "archived", 7], ["Bookshelf Oak 5-Tier", 1, "active", 19], ["Cable Organizer Kit", 3, "active", 520],
  ["Memory Card 512GB", 2, "active", 260],
].map(([name, cat, status, stock], i) => ({
  id: `p${i + 1}`,
  name: name as string,
  category: CATEGORIES[cat as number],
  status: status as DemoProduct["status"],
  stock: stock as number,
}));

const RECIPIENTS: TransferItem[] = [
  "Layla Haddad", "Noah Bennett", "Amira Saleh", "Lucas Meyer", "Sofia Rossi", "Omar Farouk",
  "Chloe Martin", "Yusuf Demir", "Emma Clarke", "Karim Nasser", "Mia Schneider", "Ravi Patel",
].map((name, i) => ({ id: `c${i + 1}`, text: `${name} <${name.split(" ")[0].toLowerCase()}@example.com>` }));

function ValueBox({ items }: { items: TransferItem[] }) {
  const { t } = useI18n();
  return (
    <div className="rounded-lg border bg-muted/40 p-3">
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">
        {t("uiKit.transferList.value")} · {t("uiKit.transferList.selected", { count: items.length })}
      </p>
      <pre dir="ltr" className="scrollbar-slim max-h-24 overflow-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed">
        {JSON.stringify(items.map((i) => i.id))}
      </pre>
    </div>
  );
}

export default function TransferListPage() {
  const { t, locale } = useI18n();

  // Basic: country names localised with Intl, recomputed per language.
  const countries = React.useMemo<TransferItem[]>(() => {
    const names = new Intl.DisplayNames([LOCALES[locale].intl], { type: "region" });
    return COUNTRY_CODES.map((code) => ({ id: code, text: names.of(code) ?? code }));
  }, [locale]);
  const [zone, setZone] = React.useState<TransferItem[]>(() => countries.filter((c) => ["AE", "SA", "QA"].includes(String(c.id))));

  // Filters: permission matrix over local data.
  const permissions = React.useMemo(
    () =>
      MODULES.flatMap((module) =>
        ACTIONS.map((action) => ({
          id: `${module}.${action}`,
          module,
          action,
          text: `${t(`layout.nav.${module}` as TKey)} · ${t(`uiKit.transferList.actions.${action}`)}`,
        })),
      ),
    [t],
  );
  const permissionFetch = React.useMemo(
    () =>
      createLocalFetch(permissions, {
        toItem: ({ id, text }) => ({ id, text }),
        filters: {
          module: (p, v) => inValues(v, p.module),
          action: (p, v) => inValues(v, p.action),
        },
      }),
    [permissions],
  );
  const permissionFilters = React.useMemo<FilterConfig[]>(
    () => [
      {
        type: "select",
        key: "module",
        label: t("uiKit.transferList.filters.module"),
        options: MODULES.map((m) => ({ label: t(`layout.nav.${m}` as TKey), value: m })),
      },
      {
        type: "checkbox",
        key: "action",
        label: t("uiKit.transferList.filters.action"),
        options: ACTIONS.map((a) => ({ label: t(`uiKit.transferList.actions.${a}`), value: a })),
      },
    ],
    [t],
  );
  const [granted, setGranted] = React.useState<TransferItem[]>(() =>
    permissions.filter((p) => p.action === "view").map(({ id, text }) => ({ id, text })),
  );

  // Async: same idea, with latency standing in for a network request.
  const productFetch = React.useMemo(
    () =>
      createLocalFetch(PRODUCTS, {
        toItem: (p) => ({ id: p.id, text: `${p.name} · ${p.category}` }),
        filters: {
          category: (p, v) => inValues(v, p.category),
          status: (p, v) => inValues(v, p.status),
          inStock: (p, v) => !v || p.stock > 0,
        },
        delay: 450,
      }),
    [],
  );
  const productFilters = React.useMemo<FilterConfig[]>(
    () => [
      {
        type: "select",
        key: "category",
        label: t("uiKit.transferList.remote.category"),
        options: CATEGORIES.map((c) => ({ label: c, value: c })),
      },
      {
        type: "radio",
        key: "status",
        label: t("uiKit.transferList.remote.status"),
        options: (["active", "draft", "archived"] as const).map((s) => ({ label: t(`common.status.${s}`), value: s })),
      },
      { type: "switch", key: "inStock", label: t("uiKit.transferList.remote.inStock") },
    ],
    [t],
  );
  const [collection, setCollection] = React.useState<TransferItem[]>([]);

  // Copy & paste between two independent lists.
  const [campaignA, setCampaignA] = React.useState<TransferItem[]>(() => RECIPIENTS.slice(0, 4));
  const [campaignB, setCampaignB] = React.useState<TransferItem[]>([]);

  const sections = [
    { id: "basic", title: t("uiKit.transferList.basic.title") },
    { id: "filters", title: t("uiKit.transferList.filters.title") },
    { id: "remote", title: t("uiKit.transferList.remote.title") },
    { id: "clipboard", title: t("uiKit.transferList.clipboard.title") },
  ];

  return (
    <ShowcasePage title={t("uiKit.transferList.title")} description={t("uiKit.transferList.description")} sections={sections}>
      <Showcase
        id="basic"
        title={t("uiKit.transferList.basic.title")}
        description={t("uiKit.transferList.basic.description")}
        className="space-y-4"
        code={`
import { TransferList, type TransferItem } from "@/components/ui/transfer-list";

// Keep the array stable: a module constant or useMemo.
const countries: TransferItem[] = [{ id: "AE", text: "United Arab Emirates" }, …];

const [zone, setZone] = React.useState<TransferItem[]>([]);

<TransferList label="Countries" remoteUrl={countries} value={zone} onChange={setZone} isFilter={false} />`}
      >
        <TransferList label={t("uiKit.transferList.basic.label")} remoteUrl={countries} value={zone} onChange={setZone} isFilter={false} />
        <ValueBox items={zone} />
      </Showcase>

      <Showcase
        id="filters"
        title={t("uiKit.transferList.filters.title")}
        description={t("uiKit.transferList.filters.description")}
        className="space-y-4"
        code={`
import { TransferList, createLocalFetch, inValues, type FilterConfig } from "@/components/ui/transfer-list";

const fetchPermissions = createLocalFetch(permissions, {
  toItem: (p) => ({ id: p.id, text: p.label }),
  filters: {
    module: (p, value) => inValues(value, p.module),
    action: (p, value) => inValues(value, p.action),
  },
});

const filters: FilterConfig[] = [
  { type: "select", key: "module", label: "Module", options: modules },
  { type: "checkbox", key: "action", label: "Action", options: actions },
];

<TransferList
  label="Permissions"
  remoteUrl="permissions"
  fetchFn={fetchPermissions}
  filters={filters}
  value={granted}
  onChange={setGranted}
/>`}
      >
        <TransferList
          label={t("uiKit.transferList.filters.label")}
          remoteUrl="local://permissions"
          fetchFn={permissionFetch}
          filters={permissionFilters}
          value={granted}
          onChange={setGranted}
        />
        <ValueBox items={granted} />
      </Showcase>

      <Showcase
        id="remote"
        title={t("uiKit.transferList.remote.title")}
        description={t("uiKit.transferList.remote.description")}
        className="space-y-4"
        code={`
import { TransferList, defaultFetchFn } from "@/components/ui/transfer-list";

// defaultFetchFn sends ?search=…&filter=… and accepts [...] or { data: [...] }.
<TransferList
  label="Products"
  remoteUrl="/api/products/list"
  fetchFn={defaultFetchFn}
  filters={[
    { type: "select", key: "category", label: "Category", options: categories },
    { type: "radio", key: "status", label: "Status", options: statuses },
    { type: "switch", key: "inStock", label: "In stock only" },
  ]}
  value={collection}
  onChange={setCollection}
/>`}
      >
        <TransferList
          label={t("uiKit.transferList.remote.label")}
          remoteUrl="mock://products"
          fetchFn={productFetch}
          filters={productFilters}
          value={collection}
          onChange={setCollection}
        />
        <ValueBox items={collection} />
      </Showcase>

      <Showcase
        id="clipboard"
        title={t("uiKit.transferList.clipboard.title")}
        description={t("uiKit.transferList.clipboard.description")}
        className="space-y-4"
        code={`
// Copy writes the included items as JSON (and to a shared in-memory clipboard);
// Paste in any other TransferList adds them.
<TransferList label="Campaign A recipients" remoteUrl={recipients} value={a} onChange={setA} isFilter={false} />
<TransferList label="Campaign B recipients" remoteUrl={recipients} value={b} onChange={setB} isFilter={false} />`}
      >
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Info className="size-3.5 shrink-0" />
          {t("uiKit.transferList.clipboard.hint")}
        </p>
        <TransferList label={t("uiKit.transferList.clipboard.source")} remoteUrl={RECIPIENTS} value={campaignA} onChange={setCampaignA} isFilter={false} />
        <TransferList label={t("uiKit.transferList.clipboard.target")} remoteUrl={RECIPIENTS} value={campaignB} onChange={setCampaignB} isFilter={false} />
        <div className="grid gap-3 sm:grid-cols-2">
          <ValueBox items={campaignA} />
          <ValueBox items={campaignB} />
        </div>
      </Showcase>
    </ShowcasePage>
  );
}
