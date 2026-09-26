import * as React from "react";
import { Keyboard, Pencil } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Offcanvas } from "@/components/ui/offcanvas";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  ComposeWindow,
  CreateLabelModal,
  EMPTY_DRAFT,
  EMPTY_FILTERS,
  MailList,
  MailReader,
  MailSidebar,
  MailSnackbar,
  PAGE_SIZE,
  ShortcutsModal,
  matchesFilters,
  matchesQuery,
  matchesView,
  threadDate,
  useMailActions,
  useMailStore,
  type ComposeDraft,
  type MailFilters,
  type MailView,
  type ReplyMode,
  type ReplyState,
} from "@/components/mail";
import { useT } from "@/i18n";
import type { MailCategory, MailThread } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";

const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;

export default function MailPage() {
  const t = useT();
  const threads = useMailStore((s) => s.threads);
  const update = useMailStore((s) => s.update);
  const actions = useMailActions();

  const [view, setView] = React.useState<MailView>("inbox");
  const [category, setCategory] = React.useState<MailCategory>("primary");
  const [query, setQuery] = React.useState("");
  const [filters, setFilters] = React.useState<MailFilters>(EMPTY_FILTERS);
  const [page, setPage] = React.useState(0);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set());
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [compose, setCompose] = React.useState<{ key: number; draft: ComposeDraft } | null>(null);
  const [reply, setReply] = React.useState<ReplyState | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [labelModalOpen, setLabelModalOpen] = React.useState(false);
  const [confirmIds, setConfirmIds] = React.useState<string[] | null>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);

  const visible = React.useMemo(() => {
    const searching = query.trim() !== "";
    return threads
      .filter(
        (th) =>
          (searching && view === "inbox" ? th.folder === "inbox" : matchesView(th, view, category)) &&
          matchesQuery(th, query) &&
          matchesFilters(th, filters),
      )
      .sort((a, b) => threadDate(b).localeCompare(threadDate(a)));
  }, [threads, view, category, query, filters]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageThreads = visible.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const active = threads.find((th) => th.id === activeId) ?? null;
  const activeIndex = active ? visible.findIndex((th) => th.id === active.id) : -1;

  const resetListState = () => {
    setPage(0);
    setSelectedIds(new Set());
  };

  const openCompose = React.useCallback((draft: ComposeDraft = EMPTY_DRAFT) => {
    setCompose({ key: Date.now(), draft });
  }, []);

  const editDraft = React.useCallback(
    (thread: MailThread) => {
      const m = thread.messages[thread.messages.length - 1];
      openCompose({
        draftId: thread.id,
        to: m.to,
        cc: m.cc ?? [],
        bcc: [],
        subject: thread.subject,
        body: m.body,
        uploads: (m.attachments ?? []).map((a) => ({ ...a, progress: 100 })),
      });
    },
    [openCompose],
  );

  const open = (thread: MailThread) => {
    if (thread.folder === "drafts") {
      editDraft(thread);
      return;
    }
    setActiveId(thread.id);
    setReply(null);
    if (thread.unread) update([thread.id], { unread: false });
  };

  React.useEffect(() => {
    if (isDesktop() && visible[0]) open(visible[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectView = (next: MailView) => {
    setView(next);
    setQuery("");
    setFilters(EMPTY_FILTERS);
    resetListState();
    setDrawerOpen(false);
    if (!isDesktop()) setActiveId(null);
  };

  const act = (fn: (ids: string[]) => void, after: "next" | "close" | "stay" = "next") => {
    if (!active) return;
    const next = visible[activeIndex + 1] ?? visible[activeIndex - 1] ?? null;
    fn([active.id]);
    setReply(null);
    setSelectedIds((prev) => {
      if (!prev.has(active.id)) return prev;
      const copy = new Set(prev);
      copy.delete(active.id);
      return copy;
    });
    if (after === "close" || (after === "next" && !isDesktop())) setActiveId(null);
    else if (after === "next") {
      if (next) open(next);
      else setActiveId(null);
    }
  };

  const startReply = (mode: ReplyMode, text = "") => setReply({ mode, text, key: Date.now() });

  const viewSent = (threadId: string) => {
    selectView("sent");
    setActiveId(threadId);
  };

  const confirmDelete = () => {
    if (!confirmIds) return;
    actions.deleteForever(confirmIds);
    if (activeId && confirmIds.includes(activeId)) setActiveId(null);
    setSelectedIds(new Set());
    setConfirmIds(null);
  };

  const shortcutRef = React.useRef<(e: KeyboardEvent) => void>(() => undefined);
  React.useLayoutEffect(() => {
    shortcutRef.current = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;
      if (shortcutsOpen || labelModalOpen || confirmIds || drawerOpen || document.body.style.overflow === "hidden") return;

      const move = (delta: number) => {
        const next = activeIndex === -1 ? visible[0] : visible[activeIndex + delta];
        if (!next) return;
        open(next);
        setPage(Math.floor(visible.indexOf(next) / PAGE_SIZE));
      };
      const canReply = active && !["drafts", "scheduled", "spam"].includes(active.folder);

      switch (e.key) {
        case "?":
          setShortcutsOpen(true);
          break;
        case "/":
          searchRef.current?.focus();
          break;
        case "c":
          openCompose();
          break;
        case "j":
          move(1);
          break;
        case "k":
          move(-1);
          break;
        case "o":
          if (!active && visible[0]) open(visible[0]);
          break;
        case "u":
          setActiveId(null);
          break;
        case "U":
          act((ids) => actions.setRead(ids, false, true), "close");
          break;
        case "e":
          if (active) act(active.folder === "archive" ? actions.moveToInbox : actions.archive);
          break;
        case "s":
          if (active) actions.setStarred([active.id], !active.starred);
          break;
        case "#":
          if (active) {
            if (active.folder === "trash" || active.folder === "spam") setConfirmIds([active.id]);
            else act(actions.trash);
          }
          break;
        case "x":
          if (active) {
            setSelectedIds((prev) => {
              const copy = new Set(prev);
              if (copy.has(active.id)) copy.delete(active.id);
              else copy.add(active.id);
              return copy;
            });
          }
          break;
        case "r":
        case "a":
        case "f":
          if (canReply) startReply(e.key === "r" ? "reply" : e.key === "a" ? "replyAll" : "forward");
          break;
        case "Escape":
          if (reply) setReply(null);
          else if (selectedIds.size) setSelectedIds(new Set());
          return;
        default:
          return;
      }
      e.preventDefault();
    };
  });

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => shortcutRef.current(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const sidebarProps = {
    view,
    onSelect: selectView,
    onCompose: () => {
      setDrawerOpen(false);
      openCompose();
    },
    onCreateLabel: () => {
      setDrawerOpen(false);
      setLabelModalOpen(true);
    },
  };

  return (
    <div className="flex flex-col">
      <PageHeader
        title={t("mail.title")}
        description={t("mail.description")}
        className="hidden sm:flex"
        actions={
          <Button variant="outline" size="sm" onClick={() => setShortcutsOpen(true)} className="gap-1.5">
            <Keyboard className="size-3.5" />
            {t("mail.toolbar.shortcuts")}
          </Button>
        }
      />

      <Card className="flex h-[calc(100dvh-5.5rem)] min-h-[420px] overflow-hidden rounded-xl sm:h-[calc(100dvh-12rem)] lg:h-[calc(100dvh-13rem)]">
        <aside className="hidden w-[68px] shrink-0 border-e bg-card lg:flex xl:hidden">
          <MailSidebar {...sidebarProps} compact className="w-full" />
        </aside>
        <aside className="hidden w-60 shrink-0 border-e bg-card xl:flex">
          <MailSidebar {...sidebarProps} className="w-full" />
        </aside>

        <MailList
          view={view}
          category={category}
          onCategoryChange={(c) => {
            setCategory(c);
            resetListState();
          }}
          threads={pageThreads}
          total={visible.length}
          page={currentPage}
          onPageChange={(p) => {
            setPage(p);
            setSelectedIds(new Set());
          }}
          query={query}
          onQueryChange={(q) => {
            setQuery(q);
            resetListState();
          }}
          filters={filters}
          onFiltersChange={(f) => {
            setFilters(f);
            resetListState();
          }}
          selectedIds={selectedIds}
          onSelectedChange={setSelectedIds}
          activeId={activeId}
          onOpen={open}
          onOpenFolders={() => setDrawerOpen(true)}
          onDeleteForever={setConfirmIds}
          onCreateLabel={() => setLabelModalOpen(true)}
          onShowShortcuts={() => setShortcutsOpen(true)}
          actions={actions}
          searchRef={searchRef}
          className={cn(
            "w-full shrink-0 md:w-72 md:border-e xl:w-80 min-[1400px]:w-96",
            active ? "hidden md:flex" : "flex",
          )}
        />

        <MailReader
          thread={active}
          position={activeIndex >= 0 ? { index: activeIndex, total: visible.length } : null}
          onPrev={activeIndex > 0 ? () => open(visible[activeIndex - 1]) : undefined}
          onNext={activeIndex >= 0 && activeIndex < visible.length - 1 ? () => open(visible[activeIndex + 1]) : undefined}
          onBack={() => setActiveId(null)}
          onAct={act}
          onDeleteForever={setConfirmIds}
          onCreateLabel={() => setLabelModalOpen(true)}
          onEditDraft={editDraft}
          actions={actions}
          reply={reply}
          onReply={startReply}
          onReplyClose={() => setReply(null)}
          className={cn("flex-1", active ? "flex" : "hidden md:flex")}
        />
      </Card>

      {!active && !compose && (
        <Button
          onClick={() => openCompose()}
          className="fixed bottom-[4.25rem] end-5 z-30 h-12 gap-2 rounded-2xl px-5 shadow-overlay md:hidden"
        >
          <Pencil />
          {t("mail.compose")}
        </Button>
      )}

      <Offcanvas open={drawerOpen} onClose={() => setDrawerOpen(false)} side="left" size="sm" title={t("mail.title")} className="lg:hidden">
        <div className="-m-5 h-[calc(100%+2.5rem)]">
          <MailSidebar {...sidebarProps} />
        </div>
      </Offcanvas>

      {compose && (
        <ComposeWindow
          key={compose.key}
          initial={compose.draft}
          onClose={() => setCompose(null)}
          onReopen={openCompose}
          onViewSent={viewSent}
        />
      )}

      <CreateLabelModal open={labelModalOpen} onClose={() => setLabelModalOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <ConfirmDialog
        open={confirmIds !== null}
        onClose={() => setConfirmIds(null)}
        onConfirm={confirmDelete}
        title={t("mail.confirm.deleteForeverTitle")}
        description={t("mail.confirm.deleteForeverDescription", { count: confirmIds?.length ?? 0 })}
        confirmLabel={t("mail.actions.deleteForever")}
        cancelLabel={t("common.actions.cancel")}
      />
      <MailSnackbar />
    </div>
  );
}
