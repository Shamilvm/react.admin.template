import * as React from "react";
import { X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useT, type TKey } from "@/i18n";
import { useMailStore } from "./mail-store";

const SHORTCUT_GROUPS: { title: TKey; items: [string[], TKey][] }[] = [
  {
    title: "mail.shortcuts.navigation",
    items: [
      [["j"], "mail.shortcuts.next"],
      [["k"], "mail.shortcuts.previous"],
      [["o"], "mail.shortcuts.open"],
      [["u"], "mail.shortcuts.back"],
      [["/"], "mail.shortcuts.search"],
      [["?"], "mail.shortcuts.help"],
      [["Esc"], "mail.shortcuts.close"],
    ],
  },
  {
    title: "mail.shortcuts.actions",
    items: [
      [["c"], "mail.shortcuts.compose"],
      [["r"], "mail.shortcuts.reply"],
      [["a"], "mail.shortcuts.replyAll"],
      [["f"], "mail.shortcuts.forward"],
      [["e"], "mail.shortcuts.archive"],
      [["s"], "mail.shortcuts.star"],
      [["#"], "mail.shortcuts.delete"],
      [["x"], "mail.shortcuts.select"],
      [["⇧", "u"], "mail.shortcuts.unread"],
    ],
  },
];

export function ShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <Modal open={open} onClose={onClose} size="lg" title={t("mail.shortcuts.title")} description={t("mail.shortcuts.description")}>
      <div className="grid gap-6 sm:grid-cols-2">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{t(group.title)}</h3>
            <ul className="divide-y rounded-lg border">
              {group.items.map(([keys, label]) => (
                <li key={label} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span>{t(label)}</span>
                  <span className="flex shrink-0 gap-1" dir="ltr">
                    {keys.map((k) => (
                      <kbd key={k} className="min-w-6 rounded-md border border-b-2 bg-muted px-1.5 py-0.5 text-center font-mono text-xs">
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  );
}

export function MailSnackbar() {
  const t = useT();
  const snackbar = useMailStore((s) => s.snackbar);
  const hide = useMailStore((s) => s.hideSnackbar);

  React.useEffect(() => {
    if (!snackbar) return;
    const id = window.setTimeout(hide, snackbar.undo ? 7000 : 4000);
    return () => window.clearTimeout(id);
  }, [snackbar, hide]);

  React.useEffect(() => hide, [hide]);

  if (!snackbar) return null;

  return (
    <div
      key={snackbar.id}
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[60] flex items-center gap-2 rounded-lg bg-foreground py-2 pe-2 ps-4 text-sm text-background shadow-overlay animate-toast-in sm:inset-x-auto sm:bottom-5 sm:start-5 sm:max-w-md"
    >
      <span className="min-w-0 flex-1 py-1">{snackbar.message}</span>
      {snackbar.undo && (
        <button
          type="button"
          onClick={() => {
            snackbar.undo?.();
            hide();
          }}
          className="shrink-0 rounded-md px-2.5 py-1.5 text-sm font-semibold text-background hover:bg-background/15"
        >
          {t("mail.actions.undo")}
        </button>
      )}
      {snackbar.action && (
        <button
          type="button"
          onClick={() => {
            snackbar.action?.onClick();
            hide();
          }}
          className="shrink-0 rounded-md px-2.5 py-1.5 text-sm font-semibold text-background hover:bg-background/15"
        >
          {snackbar.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={hide}
        aria-label={t("common.toast.close")}
        className="flex size-7 shrink-0 items-center justify-center rounded-md text-background/70 hover:bg-background/15 hover:text-background"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
