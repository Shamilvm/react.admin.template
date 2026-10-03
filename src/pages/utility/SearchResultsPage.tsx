import * as React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Contact, FileText, LayoutGrid, Package, SearchX, ShoppingCart, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { SearchInput } from "@/components/ui/search-input";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NAV_SECTIONS } from "@/components/layout/nav-config";
import { useUsers } from "@/hooks/use-users";
import { useOrders, useProducts } from "@/hooks/use-data";
import { useEmployees } from "@/hooks/use-hr";
import { useInvoices } from "@/hooks/use-finance";
import { useT, type TKey } from "@/i18n";
import { invoiceTotals } from "@/lib/mock/finance";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

type Kind = "pages" | "users" | "employees" | "products" | "orders" | "invoices";

interface Hit {
  id: string;
  kind: Kind;
  title: string;
  subtitle: string;
  to: string;
  meta?: React.ReactNode;
  avatar?: string;
  icon?: React.ReactNode;
}

const KIND_ICON: Record<Kind, React.ReactNode> = {
  pages: <LayoutGrid />,
  users: <Users />,
  employees: <Contact />,
  products: <Package />,
  orders: <ShoppingCart />,
  invoices: <FileText />,
};

const SUGGESTIONS = ["Alice", "Engineering", "INV-2026", "Headphones", "payroll"];

/** Wraps each occurrence of the query in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "ig"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="rounded-sm bg-warning/30 text-inherit">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

export default function SearchResultsPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [draft, setDraft] = React.useState(query);
  const [tab, setTab] = React.useState<Kind | "all">("all");
  React.useEffect(() => setDraft(query), [query]);

  const users = useUsers({ page: 1, pageSize: 1000 });
  const products = useProducts({ page: 1, pageSize: 1000 });
  const orders = useOrders({ page: 1, pageSize: 1000 });
  const employees = useEmployees();
  const invoices = useInvoices();
  const loading = users.isLoading || products.isLoading || orders.isLoading || employees.isLoading || invoices.isLoading;

  const hits = React.useMemo<Hit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const has = (...fields: (string | undefined)[]) => fields.some((f) => f?.toLowerCase().includes(q));
    const out: Hit[] = [];

    for (const section of NAV_SECTIONS)
      for (const item of section.items) {
        const label = t(item.labelKey);
        if (has(label, ...(item.keywords ?? [])))
          out.push({
            id: `page-${item.to}`,
            kind: "pages",
            title: label,
            subtitle: `${t(section.labelKey)} · ${item.to}`,
            to: item.to,
            icon: <item.icon />,
          });
      }

    for (const u of users.data?.data ?? [])
      if (has(u.name, u.email, u.department))
        out.push({ id: u.id, kind: "users", title: u.name, subtitle: `${u.email} · ${u.department}`, to: `/users/${u.id}`, avatar: u.name, meta: <StatusBadge tone={u.status === "active" ? "success" : "muted"}>{t(`common.status.${u.status}` as TKey)}</StatusBadge> });

    for (const e of employees.data ?? [])
      if (has(e.name, e.email, e.title, e.employeeNo))
        out.push({ id: e.id, kind: "employees", title: e.name, subtitle: `${e.title} · ${e.employeeNo}`, to: `/hr/employees/${e.id}`, avatar: e.name, meta: <span className="text-xs text-muted-foreground">{e.location}</span> });

    for (const p of products.data?.data ?? [])
      if (has(p.name, p.sku, p.category, ...p.tags))
        out.push({ id: p.id, kind: "products", title: p.name, subtitle: `${p.sku} · ${p.category}`, to: `/products/${p.id}`, meta: <span className="numeric text-sm font-semibold">{formatCurrency(p.price, "USD", 2)}</span> });

    for (const o of orders.data?.data ?? [])
      if (has(o.orderNumber, o.customer.name, o.customer.email))
        out.push({ id: o.id, kind: "orders", title: o.orderNumber, subtitle: `${o.customer.name} · ${formatDate(o.createdAt)}`, to: `/orders/${o.id}`, meta: <span className="numeric text-sm font-semibold">{formatCurrency(o.total, "USD", 2)}</span> });

    for (const i of invoices.data ?? [])
      if (has(i.number, i.client.company, i.client.name))
        out.push({ id: i.id, kind: "invoices", title: i.number, subtitle: `${i.client.company} · ${formatDate(i.issueDate)}`, to: `/finance/invoices/${i.id}`, meta: <span className="numeric text-sm font-semibold">{formatCurrency(invoiceTotals(i).total, "USD", 2)}</span> });

    return out;
  }, [query, t, users.data, employees.data, products.data, orders.data, invoices.data]);

  const kinds: Kind[] = ["pages", "users", "employees", "products", "orders", "invoices"];
  const byKind = (k: Kind) => hits.filter((h) => h.kind === k);
  const submit = (value: string) => {
    setParams(value.trim() ? { q: value.trim() } : {});
    setTab("all");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-lg font-bold tracking-tight sm:text-xl">{t("pages.search.title")}</h1>
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
        >
          <SearchInput
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("pages.search.placeholder")}
            aria-label={t("pages.search.placeholder")}
            className="h-11 text-base"
            autoFocus={!query}
          />
        </form>
        {query && !loading && (
          <p className="mt-2 text-sm text-muted-foreground">{t("pages.search.resultsFor", { count: hits.length, query })}</p>
        )}
      </div>

      {!query ? (
        <EmptyPrompt onPick={submit} body={t("pages.search.prompt")} />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : hits.length === 0 ? (
        <EmptyPrompt onPick={submit} title={t("pages.search.emptyTitle")} body={t("pages.search.emptyBody")} />
      ) : (
        <>
          <Tabs
            tabs={[
              { id: "all", label: t("pages.search.tabs.all"), badge: <Count n={hits.length} /> },
              ...kinds
                .filter((k) => byKind(k).length)
                .map((k) => ({ id: k, label: t(`pages.search.tabs.${k}`), badge: <Count n={byKind(k).length} /> })),
            ]}
            active={tab}
            onChange={(v) => setTab(v as Kind | "all")}
          />
          {(tab === "all" ? kinds : [tab]).map((k) => {
            const list = byKind(k);
            if (!list.length) return null;
            const shown = tab === "all" ? list.slice(0, 4) : list;
            return (
              <section key={k}>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground [&_svg]:size-3.5">
                    {KIND_ICON[k]} {t(`pages.search.tabs.${k}`)}
                  </h2>
                  {tab === "all" && list.length > shown.length && (
                    <button type="button" onClick={() => setTab(k)} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                      {t("pages.search.seeAll", { count: list.length })} <ArrowRight className="size-3" />
                    </button>
                  )}
                </div>
                <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-card">
                  {shown.map((h) => (
                    <li key={h.id}>
                      <Link to={h.to} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
                        {h.avatar ? (
                          <Avatar name={h.avatar} size="md" />
                        ) : (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
                            {h.icon ?? KIND_ICON[h.kind]}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={cn("truncate text-sm font-medium", (k === "orders" || k === "invoices") && "font-mono")}>
                            <Highlight text={h.title} query={query} />
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            <Highlight text={h.subtitle} query={query} />
                          </p>
                        </div>
                        {h.meta && <div className="hidden shrink-0 sm:block">{h.meta}</div>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}

function Count({ n }: { n: number }) {
  return <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">{n}</span>;
}

function EmptyPrompt({ title, body, onPick }: { title?: string; body: string; onPick: (q: string) => void }) {
  const t = useT();
  return (
    <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center">
      <SearchX className="mx-auto size-10 text-muted-foreground/50" />
      {title && <p className="mt-3 font-semibold">{title}</p>}
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-muted-foreground">{t("pages.search.suggestions")}</span>
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => onPick(s)} className="rounded-full border bg-muted/40 px-3 py-1 font-medium hover:bg-muted">
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
