import * as React from "react";
import { Check, ChevronDown, Maximize2, Minimize2, Minus, Send, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useT } from "@/i18n";
import type { MailContact } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { FormatToolbar, UploadList, useUploads, type Upload } from "./composer-parts";
import { IconButton, MenuButton } from "./mail-menu";
import { useMailStore } from "./mail-store";
import { createId } from "./mail-utils";
import { RecipientInput } from "./recipient-input";
import { ScheduleMenu } from "./time-menus";
import { useSendMail } from "./use-mail-actions";

export interface ComposeDraft {
  draftId?: string;
  to: MailContact[];
  cc: MailContact[];
  bcc: MailContact[];
  subject: string;
  body: string;
  uploads?: Upload[];
}

export const EMPTY_DRAFT: ComposeDraft = { to: [], cc: [], bcc: [], subject: "", body: "" };

type WindowMode = "normal" | "minimized" | "maximized";

export function ComposeWindow({
  initial,
  onClose,
  onReopen,
  onViewSent,
}: {
  initial: ComposeDraft;
  onClose: () => void;
  onReopen: (draft: ComposeDraft) => void;
  onViewSent: (threadId: string) => void;
}) {
  const t = useT();
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const remove = useMailStore((s) => s.remove);
  const { send, saveDraft } = useSendMail();
  const { uploads, add, remove: removeUpload } = useUploads(initial.uploads);
  const [mode, setMode] = React.useState<WindowMode>("normal");
  const [to, setTo] = React.useState(initial.to);
  const [cc, setCc] = React.useState(initial.cc);
  const [bcc, setBcc] = React.useState(initial.bcc);
  const [showCc, setShowCc] = React.useState(initial.cc.length > 0);
  const [showBcc, setShowBcc] = React.useState(initial.bcc.length > 0);
  const [subject, setSubject] = React.useState(initial.subject);
  const [body, setBody] = React.useState(initial.body);
  const [saveState, setSaveState] = React.useState<"idle" | "saving" | "saved">(initial.draftId ? "saved" : "idle");
  const [confirmDiscard, setConfirmDiscard] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const draftIdRef = React.useRef(initial.draftId ?? createId("draft"));
  const dirtyRef = React.useRef(false);
  const menusOpen = React.useRef(0);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const toRef = React.useRef<HTMLInputElement>(null);
  const titleId = React.useId();

  const trackMenu = React.useCallback((open: boolean) => {
    menusOpen.current = Math.max(0, menusOpen.current + (open ? 1 : -1));
  }, []);

  const attachments = uploads.filter((u) => u.progress >= 100).map((u) => ({ id: u.id, name: u.name, size: u.size }));
  const hasContent = to.length + cc.length + bcc.length > 0 || subject.trim() !== "" || body.trim() !== "" || uploads.length > 0;
  const snapshot = (): ComposeDraft => ({ draftId: draftIdRef.current, to, cc, bcc, subject, body, uploads });

  React.useEffect(() => {
    if (!dirtyRef.current) {
      dirtyRef.current = true;
      return;
    }
    if (!hasContent) return;
    setSaveState("saving");
    const id = window.setTimeout(() => {
      saveDraft({ draftId: draftIdRef.current, to, cc, bcc, subject, body, attachments });
      setSaveState("saved");
    }, 1200);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, cc, bcc, subject, body, uploads.length]);

  const close = () => {
    if (hasContent) {
      saveDraft({ draftId: draftIdRef.current, to, cc, bcc, subject, body, attachments });
      showSnackbar({ message: t("mail.feedback.draftSaved") });
    }
    onClose();
  };

  const discard = () => {
    remove([draftIdRef.current]);
    showSnackbar({ message: t("mail.feedback.draftDiscarded") });
    onClose();
  };

  const submit = (scheduledFor?: Date) => {
    if (to.length + cc.length + bcc.length === 0) {
      setError(t("mail.composer.noRecipients"));
      toRef.current?.focus();
      return;
    }
    const draft = snapshot();
    send(
      { to, cc, bcc, subject, body, attachments, scheduledFor, draftId: draftIdRef.current },
      { onUndo: () => onReopen({ ...draft, draftId: undefined }), onView: onViewSent },
    );
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && menusOpen.current === 0 && !confirmDiscard) {
      e.stopPropagation();
      close();
    }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
  };

  const title = subject.trim() || t("mail.newMessage");
  const minimized = mode === "minimized";
  const maximized = mode === "maximized";

  return (
    <>
      {maximized && <div className="fixed inset-0 z-40 hidden bg-black/40 backdrop-blur-[2px] md:block" onClick={() => setMode("normal")} aria-hidden />}
      <div
        role="dialog"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden bg-card shadow-overlay animate-fade-in",
          "inset-0 md:inset-auto md:border",
          maximized
            ? "md:inset-0 md:m-auto md:h-[min(52rem,calc(100dvh-4rem))] md:w-[min(64rem,calc(100vw-4rem))] md:rounded-xl"
            : minimized
              ? "md:bottom-0 md:end-6 md:w-72 md:rounded-t-xl"
              : "md:bottom-0 md:end-6 md:h-[min(36rem,calc(100dvh-5rem))] md:w-[min(34rem,calc(100vw-3rem))] md:rounded-t-xl",
        )}
      >
        <div
          className={cn(
            "flex h-12 shrink-0 items-center gap-1 border-b bg-muted/60 pe-2 ps-4 md:h-10",
            minimized && "md:cursor-pointer",
          )}
          onClick={() => minimized && setMode("normal")}
        >
          <IconButton label={t("mail.composer.close")} onClick={close} className="-ms-2 md:hidden">
            <X />
          </IconButton>
          <h2 id={titleId} className="min-w-0 flex-1 truncate text-sm font-semibold">
            {title}
          </h2>
          <IconButton
            label={minimized ? t("mail.composer.restore") : t("mail.composer.minimize")}
            onClick={(e) => {
              e.stopPropagation();
              setMode(minimized ? "normal" : "minimized");
            }}
            className="hidden size-7 md:inline-flex"
          >
            {minimized ? <ChevronDown className="rotate-180" /> : <Minus />}
          </IconButton>
          <IconButton
            label={maximized ? t("mail.composer.exitFullscreen") : t("mail.composer.maximize")}
            onClick={(e) => {
              e.stopPropagation();
              setMode(maximized ? "normal" : "maximized");
            }}
            className="hidden size-7 md:inline-flex"
          >
            {maximized ? <Minimize2 /> : <Maximize2 />}
          </IconButton>
          <IconButton
            label={t("mail.composer.close")}
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            className="hidden size-7 md:inline-flex"
          >
            <X />
          </IconButton>
          <Button size="icon" onClick={() => submit()} aria-label={t("mail.composer.send")} className="size-9 rounded-full md:hidden">
            <Send />
          </Button>
        </div>

        <div className={cn("flex min-h-0 flex-1 flex-col", minimized && "md:hidden")}>
          <div className="flex items-start gap-2 border-b px-4">
            <span className="w-10 shrink-0 pt-2.5 text-sm text-muted-foreground">{t("mail.composer.to")}</span>
            <RecipientInput
              value={to}
              onChange={(v) => {
                setTo(v);
                setError(null);
              }}
              label={t("mail.composer.to")}
              autoFocus={initial.to.length === 0}
              inputRef={toRef}
            />
            <div className="flex shrink-0 gap-1 pt-2 text-xs">
              {!showCc && (
                <button type="button" onClick={() => setShowCc(true)} className="rounded px-1 text-muted-foreground hover:text-foreground hover:underline" aria-label={t("mail.composer.addCc")}>
                  {t("mail.composer.cc")}
                </button>
              )}
              {!showBcc && (
                <button type="button" onClick={() => setShowBcc(true)} className="rounded px-1 text-muted-foreground hover:text-foreground hover:underline" aria-label={t("mail.composer.addBcc")}>
                  {t("mail.composer.bcc")}
                </button>
              )}
            </div>
          </div>
          {error && <p className="border-b bg-destructive/5 px-4 py-1.5 text-xs text-destructive" role="alert">{error}</p>}
          {showCc && (
            <div className="flex items-start gap-2 border-b px-4">
              <span className="w-10 shrink-0 pt-2.5 text-sm text-muted-foreground">{t("mail.composer.cc")}</span>
              <RecipientInput value={cc} onChange={setCc} label={t("mail.composer.cc")} autoFocus={initial.cc.length === 0} />
            </div>
          )}
          {showBcc && (
            <div className="flex items-start gap-2 border-b px-4">
              <span className="w-10 shrink-0 pt-2.5 text-sm text-muted-foreground">{t("mail.composer.bcc")}</span>
              <RecipientInput value={bcc} onChange={setBcc} label={t("mail.composer.bcc")} autoFocus={initial.bcc.length === 0} />
            </div>
          )}
          <input
            value={subject}
            dir="auto"
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t("mail.composer.subject")}
            aria-label={t("mail.composer.subject")}
            className="h-11 shrink-0 border-b bg-transparent px-4 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          <textarea
            ref={textareaRef}
            value={body}
            dir="auto"
            onChange={(e) => setBody(e.target.value)}
            placeholder={t("mail.composer.bodyPlaceholder")}
            aria-label={t("mail.composer.body")}
            autoFocus={initial.to.length > 0}
            className="scrollbar-slim min-h-[8rem] flex-1 resize-none bg-transparent px-4 py-3 text-base leading-relaxed outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          <UploadList uploads={uploads} onRemove={removeUpload} className="max-h-32 shrink-0 overflow-y-auto px-4 pb-3" />

          <div className="flex shrink-0 items-center gap-1 border-t px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <div className="flex shrink-0">
              <Button onClick={() => submit()} className="h-9 gap-2 rounded-e-none rounded-s-full px-5">
                <Send className="size-4" />
                {t("mail.composer.send")}
              </Button>
              <MenuButton
                label={t("mail.schedule.options")}
                onOpenChange={trackMenu}
                trigger={({ ref, open, toggle }) => (
                  <Button
                    ref={ref}
                    onClick={toggle}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-label={t("mail.schedule.options")}
                    className="h-9 rounded-e-full rounded-s-none border-s border-primary-foreground/20 px-2"
                  >
                    <ChevronDown className="size-4" />
                  </Button>
                )}
              >
                {(closeMenu) => (
                  <ScheduleMenu
                    onSelect={(date) => {
                      closeMenu();
                      trackMenu(false);
                      submit(date);
                    }}
                  />
                )}
              </MenuButton>
            </div>
            <FormatToolbar
              textareaRef={textareaRef}
              value={body}
              onChange={setBody}
              onAttach={add}
              onMenuOpenChange={trackMenu}
              className="min-w-0 flex-1 overflow-hidden"
            />
            <span className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-[11px] text-muted-foreground sm:inline-flex" aria-live="polite">
              {saveState === "saving" && t("mail.composer.saving")}
              {saveState === "saved" && (
                <>
                  <Check className="size-3 text-success" />
                  {t("mail.composer.saved")}
                </>
              )}
            </span>
            <IconButton
              label={t("mail.composer.discard")}
              onClick={() => (hasContent ? setConfirmDiscard(true) : discard())}
              className="shrink-0 hover:text-destructive"
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          discard();
        }}
        title={t("mail.confirm.discardTitle")}
        description={t("mail.confirm.discardDescription")}
        confirmLabel={t("mail.confirm.discard")}
        cancelLabel={t("mail.confirm.keepEditing")}
      />
    </>
  );
}
