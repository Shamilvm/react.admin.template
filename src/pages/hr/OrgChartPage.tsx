import * as React from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, Maximize2, Minimize2, Minus, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmployees } from "@/hooks/use-hr";
import { useT } from "@/i18n";
import type { Employee } from "@/lib/mock/hr";
import { cn, formatNumber } from "@/lib/utils";
import { departmentAccent, departmentName } from "./hr-labels";

const ZOOMS = [0.6, 0.75, 0.9, 1];

export default function OrgChartPage() {
  const t = useT();
  const { data, isLoading } = useEmployees();
  const people = React.useMemo(() => (data ?? []).filter((e) => e.status !== "terminated"), [data]);
  const childrenOf = React.useMemo(() => {
    const map = new Map<string | null, Employee[]>();
    for (const e of people) map.set(e.managerId, [...(map.get(e.managerId) ?? []), e]);
    return map;
  }, [people]);

  // Top two levels open by default.
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(["e1"]));
  const [zoom, setZoom] = React.useState(0.75);
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState("");

  const managers = React.useMemo(() => people.filter((p) => childrenOf.has(p.id)).map((p) => p.id), [people, childrenOf]);
  const match = query.trim().toLowerCase();

  // Searching expands the path to every match so it's visible.
  React.useEffect(() => {
    if (!match) return;
    const byId = new Map(people.map((p) => [p.id, p]));
    const open = new Set<string>();
    for (const p of people) {
      if (!`${p.name} ${p.title}`.toLowerCase().includes(match)) continue;
      let m = p.managerId;
      while (m) {
        open.add(m);
        m = byId.get(m)?.managerId ?? null;
      }
    }
    setExpanded((prev) => new Set([...prev, ...open]));
  }, [match, people]);

  // Start with the chart centred horizontally (scrollLeft is negative in RTL).
  React.useLayoutEffect(() => {
    const el = canvasRef.current;
    if (!el || isLoading) return;
    const offset = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollLeft = getComputedStyle(el).direction === "rtl" ? -offset : offset;
  }, [isLoading]);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const roots = childrenOf.get(null) ?? [];

  const renderNode = (person: Employee): React.ReactNode => {
    const kids = childrenOf.get(person.id) ?? [];
    const open = expanded.has(person.id);
    // A manager whose reports are all individual contributors gets a compact stacked list.
    const stackLeaves = kids.length >= 3 && kids.every((k) => !childrenOf.has(k.id));

    return (
      <li key={person.id}>
        <NodeCard
          person={person}
          reports={kids.length}
          open={open}
          highlighted={!!match && `${person.name} ${person.title}`.toLowerCase().includes(match)}
          onToggle={() => toggle(person.id)}
        />
        {open && kids.length > 0 && (
          <ul>
            {stackLeaves ? (
              <li>
                <div className="w-48 space-y-1.5 rounded-xl border bg-muted/30 p-1.5">
                  {kids.map((k) => (
                    <CompactCard
                      key={k.id}
                      person={k}
                      highlighted={!!match && `${k.name} ${k.title}`.toLowerCase().includes(match)}
                    />
                  ))}
                </div>
              </li>
            ) : (
              kids.map(renderNode)
            )}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("hr.orgChart.title")} description={t("hr.orgChart.description")} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("hr.employees.search")}
          className="h-9 sm:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-2 sm:ms-auto">
          <Button variant="outline" size="sm" onClick={() => setExpanded(new Set(managers))}>
            <Maximize2 /> {t("hr.orgChart.expandAll")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setExpanded(new Set())}>
            <Minimize2 /> {t("hr.orgChart.collapseAll")}
          </Button>
          <div className="flex items-center rounded-md border">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("hr.orgChart.zoomOut")}
              disabled={zoom === ZOOMS[0]}
              onClick={() => setZoom(ZOOMS[Math.max(0, ZOOMS.indexOf(zoom) - 1)])}
            >
              <Minus />
            </Button>
            <span className="numeric w-12 text-center text-xs">{formatNumber(zoom, { style: "percent" })}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("hr.orgChart.zoomIn")}
              disabled={zoom === ZOOMS[ZOOMS.length - 1]}
              onClick={() => setZoom(ZOOMS[Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + 1)])}
            >
              <Plus />
            </Button>
          </div>
        </div>
      </div>

      <div
        ref={canvasRef}
        className="scrollbar-slim overflow-auto rounded-xl border bg-card bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-6 shadow-card [background-size:16px_16px]"
      >
        {isLoading ? (
          <div className="flex flex-col items-center gap-6">
            <Skeleton className="h-20 w-52 rounded-xl" />
            <div className="flex gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-52 rounded-xl" />
              ))}
            </div>
          </div>
        ) : (
          <div className="org-tree mx-auto w-max" style={{ zoom }}>
            <ul>{roots.map(renderNode)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}

function NodeCard({
  person,
  reports,
  open,
  highlighted,
  onToggle,
}: {
  person: Employee;
  reports: number;
  open: boolean;
  highlighted: boolean;
  onToggle: () => void;
}) {
  const t = useT();
  return (
    <div
      className={cn(
        "relative w-44 overflow-hidden rounded-xl border bg-card text-center shadow-card transition-shadow",
        highlighted && "ring-2 ring-primary",
      )}
    >
      <div className={cn("h-1.5", departmentAccent[person.departmentId])} />
      <div className="px-3 pb-3 pt-3">
        <Avatar name={person.name} size="lg" className="mx-auto" />
        <Link to={`/hr/employees/${person.id}`} className="mt-2 block truncate text-sm font-semibold hover:text-primary">
          {person.name}
        </Link>
        <p className="truncate text-xs text-muted-foreground">{person.title}</p>
        <p className="mt-1 truncate text-[11px] text-muted-foreground/80">{departmentName(person.departmentId)}</p>
      </div>
      {reports > 0 && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={t("hr.orgChart.toggle", { name: person.name })}
          className="flex w-full items-center justify-center gap-1 border-t bg-muted/40 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          {t("hr.orgChart.reports", { count: reports })}
          {open ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
        </button>
      )}
    </div>
  );
}

function CompactCard({ person, highlighted }: { person: Employee; highlighted: boolean }) {
  return (
    <Link
      to={`/hr/employees/${person.id}`}
      className={cn(
        "flex items-center gap-2.5 rounded-lg border bg-card p-2 text-start shadow-sm hover:border-primary/40",
        highlighted && "ring-2 ring-primary",
      )}
    >
      <Avatar name={person.name} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold">{person.name}</p>
        <p className="truncate text-[11px] text-muted-foreground">{person.title}</p>
      </div>
    </Link>
  );
}
