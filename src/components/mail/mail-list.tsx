import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  EllipsisVertical,
  Flag,
  Inbox,
  Info,
  Keyboard,
  Mail,
  MailCheck,
  MailOpen,
  Menu,
  OctagonAlert,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  Star,
  Tag,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PopoverItem, PopoverSeparator } from "@/components/ui/popover";
import { useT, type TKey } from "@/i18n";
import { MAIL_CATEGORIES, type MailCategory, type MailFolderView, type MailThread } from "@/lib/mock/mail";
import { cn, formatNumber } from "@/lib/utils";
import { LabelMenu } from "./label-menu";
import { MailListRow } from "./mail-list-row";
import { IconButton, MenuButton } from "./mail-menu";
import { FOLDER_ICONS } from "./mail-sidebar";
import { useMailStore } from "./mail-store";
import { labelName, matchesView, PAGE_SIZE, type MailFilters, type MailView } from "./mail-utils";
import { SnoozeMenu } from "./time-menus";
import type { MailActions } from "./use-mail-actions";

const CATEGORY_ICONS: Record<MailCategory, LucideIcon> = {
  primary: Inbox,
  promotions: Tag,
  social: Users,
  updates: Info,
};

const FILTER_ICONS: Record<keyof MailFilters, LucideIcon> = {
  attachment: Paperclip,
  unread: Mail,
  starred: Star,
  fromMe: Send,
};

const FILTER_KEYS: Record<keyof MailFilters, TKey> = {
  attachment: "mail.search.hasAttachment",
  unread: "mail.search.unread",
  starred: "mail.search.starred",
  fromMe: "mail.search.fromMe",
};

export interface MailListProps {
  view: MailView;
  category: MailCategory;
  onCategoryChange: (category: MailCategory) => void;
  threads: MailThread[];
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  query: string;
  onQueryChange: (query: string) => void;
  filters: MailFilters;
  onFiltersChange: (filters: MailFilters) => void;
  selectedIds: Set<string>;
  onSelectedChange: (ids: Set<string>) => void;
  activeId: string | null;
  onOpen: (thread: MailThread) => void;
  onOpenFolders: () => void;
  onDeleteForever: (ids: string[]) => void;
  onCreateLabel: () => void;
  onShowShortcuts: () => void;
  actions: MailActions;
  searchRef: React.RefObject<HTMLInputElement>;
  className?: string;
}

export function MailList({
  view,
  category,
  onCategoryChange,
  threads,
  total,
  page,
  onPageChange,
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  selectedIds,
  onSelectedChange,
  activeId,
  onOpen,
  onOpenFolders,
  onDeleteForever,
  onCreateLabel,
  onShowShortcuts,
  actions,
  searchRef,
  className,
}: MailListProps) {
  const t = useT();
  const allThreads = useMailStore((s) => s.threads);
  const labels = useMailStore((s) => s.labels);
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const [refreshing, setRefreshing] = React.useState(false);
  const selectAllRef = React.useRef<HTMLInputElement>(null);
  const lastCheckedRef = React.useRef<string | null>(null);

  const labelId = view.startsWith("label:") ? view.slice(6) : undefined;
  const label = labelId ? labels.find((l) => l.id === labelId) : undefined;
  const folder = labelId ? undefined : (view as MailFolderView);
  const viewName = label ? labelName(label, t) : t(`mail.folders.${folder ?? "inbox"}`);
  const ViewIcon = folder ? FOLDER_ICONS[folder] : Tag;

  const selected = allThreads.filter((th) => selectedIds.has(th.id));
  const ids = selected.map((th) => th.id);
  const pageIds = threads.map((th) => th.id);
  const checkedOnPage = pageIds.filter((id) => selectedIds.has(id)).length;
  const allChecked = pageIds.length > 0 && checkedOnPage === pageIds.length;
  const someChecked = checkedOnPage > 0 && !allChecked;
  const filtering = query.trim() !== "" || Object.values(filters).some(Boolean);

  React.useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someChecked;
  }, [someChecked]);

  const viewUnread = allThreads.filter(
    (th) => th.unread && (view === "inbox" ? th.folder === "inbox" : matchesView(th, view, category)),
  ).length;

  const categoryUnread = (c: MailCategory) =>
    allThreads.filter((th) => th.folder === "inbox" && th.category === c && th.unread).length;

  const selectBy = (predicate: (th: MailThread) => boolean) => {
    onSelectedChange(new Set(threads.filter(predicate).map((th) => th.id)));
  };

  const clear = () => onSelectedChange(new Set());
  const run = (fn: (ids: string[]) => void) => {
    fn(ids);
    clear();
  };

  const toggleChecked = (thread: MailThread, checked: boolean, shiftKey: boolean) => {
    const next = new Set(selectedIds);
    if (shiftKey && lastCheckedRef.current) {
      const a = pageIds.indexOf(lastCheckedRef.current);
      const b = pageIds.indexOf(thread.id);
      if (a !== -1 && b !== -1) {
        pageIds.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((id) => (checked ? next.add(id) : next.delete(id)));
      }
    } else if (checked) next.add(thread.id);
    else next.delete(thread.id);
    lastCheckedRef.current = thread.id;
    onSelectedChange(next);
  };

  const refresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      showSnackbar({ message: t("mail.toolbar.refreshed") });
    }, 700);
  };

  const anyUnread = selected.some((th) => th.unread);
  const allStarred = selected.length > 0 && selected.every((th) => th.starred);
  const allImportant = selected.length > 0 && selected.every((th) => th.important);
  const from = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const to = Math.min(total, (page + 1) * PAGE_SIZE);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const bulk = (() => {
    const readToggle = (
      <IconButton
        label={anyUnread ? t("mail.actions.markRead") : t("mail.actions.markUnread")}
        onClick={() => run((x) => actions.setRead(x, anyUnread))}
        className="size-7"
      >
        {anyUnread ? <MailOpen /> : <Mail />}
      </IconButton>
    );
    if (view === "trash" || view === "spam") {
      return (
        <>
          {view === "trash" ? (
            <IconButton label={t("mail.actions.restore")} onClick={() => run(actions.restore)} className="size-7">
              <ArchiveRestore />
            </IconButton>
          ) : (
            <IconButton label={t("mail.actions.notSpam")} onClick={() => run(actions.notSpam)} className="size-7">
              <MailCheck />
            </IconButton>
          )}
          <IconButton
            label={t("mail.actions.deleteForever")}
            onClick={() => onDeleteForever(ids)}
            className="size-7 hover:text-destructive"
          >
            <Trash2 />
          </IconButton>
          {readToggle}
        </>
      );
    }
    return (
      <>
        {view === "archive" || view === "snoozed" ? (
          <IconButton
            label={t("mail.actions.moveToInbox")}
            onClick={() => run(view === "snoozed" ? actions.unsnooze : actions.moveToInbox)}
            className="size-7"
          >
            <Inbox />
          </IconButton>
        ) : (
          <IconButton label={t("mail.actions.archive")} onClick={() => run(actions.archive)} className="size-7">
            <Archive />
          </IconButton>
        )}
        <IconButton
          label={view === "drafts" ? t("mail.actions.deleteForever") : t("mail.actions.delete")}
          onClick={() => (view === "drafts" ? onDeleteForever(ids) : run(actions.trash))}
          className="size-7"
        >
          <Trash2 />
        </IconButton>
        {readToggle}
        <MenuButton label={t("mail.actions.label")} icon={<Tag />} align="end" className="size-7">
          {() => (
            <LabelMenu
              threads={selected}
              onToggle={(id, add) => actions.toggleLabel(ids, id, add)}
              onCreate={onCreateLabel}
            />
          )}
        </MenuButton>
        <MenuButton label={t("mail.actions.snooze")} icon={<Clock />} align="end" className="size-7 hidden min-[360px]:inline-flex">
          {(close) => (
            <SnoozeMenu
              onSelect={(date) => {
                close();
                run((x) => actions.snooze(x, date));
              }}
            />
          )}
        </MenuButton>
        <MenuButton label={t("mail.toolbar.more")} icon={<EllipsisVertical />} align="end" className="size-7">
          {(close) => (
            <div role="menu">
              <PopoverItem
                icon={<Star />}
                onClick={() => {
                  close();
                  actions.setStarred(ids, !allStarred);
                }}
              >
                {allStarred ? t("mail.actions.unstar") : t("mail.actions.star")}
              </PopoverItem>
              <PopoverItem
                icon={<Flag />}
                onClick={() => {
                  close();
                  actions.setImportant(ids, !allImportant);
                }}
              >
                {allImportant ? t("mail.actions.markNotImportant") : t("mail.actions.markImportant")}
              </PopoverItem>
              <PopoverSeparator />
              <PopoverItem
                icon={<OctagonAlert />}
                onClick={() => {
                  close();
                  run(actions.spam);
                }}
              >
                {t("mail.actions.spam")}
              </PopoverItem>
            </div>
          )}
        </MenuButton>
      </>
    );
  })();

  const empty = (() => {
    if (filtering) return { title: t("mail.empty.search"), description: t("mail.empty.searchDescription") };
    if (label) return { title: t("mail.empty.label"), description: t("mail.empty.labelDescription", { label: viewName }) };
    if (view === "inbox" && category !== "primary")
      return { title: t("mail.empty.category", { category: t(`mail.categories.${category}`) }), description: t("mail.empty.categoryDescription") };
    const f = folder ?? "inbox";
    return { title: t(`mail.empty.${f}`), description: t(`mail.empty.${f}Description`) };
  })();

  return (
    <section aria-label={t("mail.list.label")} className={cn("flex min-h-0 min-w-0 flex-col bg-card", className)}>
      <div className="space-y-2 border-b p-3 pb-2.5">
        <div className="flex items-center gap-2">
          <IconButton label={t("mail.sidebar.openFolders")} onClick={onOpenFolders} className="lg:hidden">
            <Menu />
          </IconButton>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  onQueryChange("");
                  e.currentTarget.blur();
                }
              }}
              placeholder={t("mail.search.placeholder", { folder: viewName })}
              aria-label={t("mail.search.label")}
              className="h-9 w-full rounded-lg border border-transparent bg-muted/60 pe-3 ps-9 text-base transition-colors placeholder:text-muted-foreground focus-visible:border-input focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="absolute end-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label={t("common.actions.clear")}
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
        <div className="scrollbar-none -mx-3 flex items-center gap-1.5 overflow-x-auto px-3" role="group" aria-label={t("mail.search.filters")}>
          {(Object.keys(FILTER_KEYS) as (keyof MailFilters)[]).map((key) => {
            const Icon = FILTER_ICONS[key];
            const on = filters[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => onFiltersChange({ ...filters, [key]: !on })}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors",
                  on
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {on ? <Check className="size-3" /> : <Icon className="size-3" />}
                {t(FILTER_KEYS[key])}
              </button>
            );
          })}
          {filtering && (
            <button
              type="button"
              onClick={() => {
                onFiltersChange({ attachment: false, unread: false, starred: false, fromMe: false });
                onQueryChange("");
              }}
              className="h-7 shrink-0 px-1.5 text-xs font-medium text-primary hover:underline"
            >
              {t("mail.search.clear")}
            </button>
          )}
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center gap-1 border-b px-2">
        <div className="flex items-center rounded-md ps-1.5 hover:bg-accent/60">
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allChecked}
            disabled={threads.length === 0}
            onChange={() => (allChecked || someChecked ? clear() : selectBy(() => true))}
            aria-label={t("mail.toolbar.selectAll")}
            className="size-4 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          />
          <MenuButton
            label={t("mail.toolbar.selectMenu")}
            trigger={({ ref, open, toggle }) => (
              <button
                ref={ref}
                type="button"
                onClick={toggle}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={t("mail.toolbar.selectMenu")}
                className="flex h-7 w-5 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronDown className="size-3.5" />
              </button>
            )}
          >
            {(close) => (
              <div role="menu" className="w-40">
                {(
                  [
                    ["all", () => true],
                    ["none", () => false],
                    ["read", (th: MailThread) => !th.unread],
                    ["unread", (th: MailThread) => th.unread],
                    ["starred", (th: MailThread) => th.starred],
                    ["unstarred", (th: MailThread) => !th.starred],
                  ] as const
                ).map(([key, predicate]) => (
                  <PopoverItem
                    key={key}
                    onClick={() => {
                      close();
                      selectBy(predicate);
                    }}
                  >
                    {t(`mail.toolbar.select.${key}`)}
                  </PopoverItem>
                ))}
              </div>
            )}
          </MenuButton>
        </div>

        {selected.length > 0 ? (
          <>
            <span className="numeric min-w-0 flex-1 truncate px-1 text-xs font-semibold text-primary" aria-live="polite">
              {t("mail.toolbar.selected", { count: selected.length })}
            </span>
            <div className="flex shrink-0 items-center">{bulk}</div>
          </>
        ) : (
          <>
            <h2 className="flex min-w-0 flex-1 items-center gap-2 px-1">
              <ViewIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate text-sm font-semibold">{viewName}</span>
              {viewUnread > 0 && (
                <span
                  className="numeric shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                  title={t("mail.toolbar.folderUnread", { count: viewUnread })}
                >
                  <span className="md:hidden min-[1400px]:inline">{t("mail.toolbar.folderUnread", { count: viewUnread })}</span>
                  <span className="hidden md:inline min-[1400px]:hidden">{formatNumber(viewUnread)}</span>
                </span>
              )}
            </h2>
            <IconButton label={t("mail.toolbar.refresh")} onClick={refresh} disabled={refreshing}>
              <RefreshCw className={cn(refreshing && "animate-spin")} />
            </IconButton>
            <MenuButton label={t("mail.toolbar.more")} icon={<EllipsisVertical />} align="end">
              {(close) => (
                <div role="menu">
                  <PopoverItem
                    icon={<MailOpen />}
                    disabled={viewUnread === 0}
                    onClick={() => {
                      close();
                      actions.setRead(
                        allThreads
                          .filter((th) => th.unread && (view === "inbox" ? th.folder === "inbox" : matchesView(th, view, category)))
                          .map((th) => th.id),
                        true,
                      );
                    }}
                  >
                    {t("mail.toolbar.markAllRead")}
                  </PopoverItem>
                  <PopoverItem
                    icon={<Keyboard />}
                    trailing={<kbd className="rounded border px-1 font-mono text-[10px]">?</kbd>}
                    onClick={() => {
                      close();
                      onShowShortcuts();
                    }}
                  >
                    {t("mail.toolbar.shortcuts")}
                  </PopoverItem>
                </div>
              )}
            </MenuButton>
          </>
        )}
      </div>

      {view === "inbox" && (
        <div role="tablist" aria-label={t("mail.folders.inbox")} className="scrollbar-none flex shrink-0 overflow-x-auto border-b px-1">
          {MAIL_CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c];
            const active = c === category;
            const unread = categoryUnread(c);
            return (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(c)}
                className={cn(
                  "relative flex h-10 flex-auto shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-2.5 text-xs font-medium transition-colors",
                  "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full",
                  active ? "text-primary after:bg-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && <Icon className="size-3.5 shrink-0" />}
                {t(`mail.categories.${c}`)}
                {unread > 0 && !active && (
                  <span
                    className="numeric shrink-0 rounded-full bg-primary px-1.5 text-[10px] font-semibold leading-4 text-primary-foreground"
                    aria-label={t("mail.categories.newCount", { count: unread })}
                    title={t("mail.categories.newCount", { count: unread })}
                  >
                    {formatNumber(unread)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto">
        {threads.length === 0 ? (
          <EmptyState
            icon={<ViewIcon />}
            title={empty.title}
            description={empty.description}
            className="h-full px-6"
          />
        ) : (
          <ul>
            {threads.map((thread) => {
              const inTrashOrSpam = thread.folder === "trash" || thread.folder === "spam";
              return (
                <MailListRow
                  key={thread.id}
                  thread={thread}
                  labels={labels}
                  hiddenLabelId={labelId}
                  active={thread.id === activeId}
                  checked={selectedIds.has(thread.id)}
                  onOpen={() => onOpen(thread)}
                  onCheckedChange={(checked, shift) => toggleChecked(thread, checked, shift)}
                  onStar={() => actions.setStarred([thread.id], !thread.starred)}
                  quickActions={{
                    archive: thread.folder === "archive" || inTrashOrSpam ? undefined : () => actions.archive([thread.id]),
                    trash: () => (inTrashOrSpam || thread.folder === "drafts" ? onDeleteForever([thread.id]) : actions.trash([thread.id])),
                    toggleRead: () => actions.setRead([thread.id], thread.unread, true),
                    snooze: inTrashOrSpam || thread.folder === "drafts" || thread.folder === "scheduled" ? undefined : (date) => actions.snooze([thread.id], date),
                  }}
                />
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-t px-3 text-xs text-muted-foreground">
        <span className="numeric truncate">
          {t("mail.pagination.range", { from: formatNumber(from), to: formatNumber(to), total: formatNumber(total) })}
        </span>
        <div className="flex items-center">
          <IconButton
            label={t("mail.pagination.previous")}
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
            className="size-7"
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            label={t("mail.pagination.next")}
            disabled={page >= pageCount - 1}
            onClick={() => onPageChange(page + 1)}
            className="size-7"
          >
            <ChevronRight />
          </IconButton>
        </div>
      </div>
    </section>
  );
}
