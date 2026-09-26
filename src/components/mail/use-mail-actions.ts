import * as React from "react";
import { t, type TKey } from "@/i18n";
import { ME, type MailAttachment, type MailContact, type MailFolder, type MailThread } from "@/lib/mock/mail";
import { createId, formatPresetTime, isMe, labelName } from "./mail-utils";
import { useMailStore } from "./mail-store";

const homeFolder = (thread: MailThread): MailFolder =>
  thread.messages.every((m) => isMe(m.from)) ? "sent" : "inbox";

export function useMailActions() {
  const update = useMailStore((s) => s.update);
  const remove = useMailStore((s) => s.remove);
  const setThreads = useMailStore((s) => s.setThreads);
  const showSnackbar = useMailStore((s) => s.showSnackbar);

  return React.useMemo(() => {
    const withUndo = (message: string, run: () => void) => {
      const snapshot = useMailStore.getState().threads;
      run();
      showSnackbar({ message, undo: () => setThreads(snapshot) });
    };
    const move = (ids: string[], folder: MailFolder | ((th: MailThread) => MailFolder), key: TKey) =>
      withUndo(t(key, { count: ids.length }), () =>
        update(ids, (th) => ({
          folder: typeof folder === "function" ? folder(th) : folder,
          snoozedUntil: undefined,
        })),
      );

    return {
      archive: (ids: string[]) => move(ids, "archive", "mail.feedback.archived"),
      moveToInbox: (ids: string[]) => move(ids, homeFolder, "mail.feedback.movedToInbox"),
      trash: (ids: string[]) => move(ids, "trash", "mail.feedback.deleted"),
      restore: (ids: string[]) => move(ids, homeFolder, "mail.feedback.restored"),
      spam: (ids: string[]) => move(ids, "spam", "mail.feedback.spam"),
      notSpam: (ids: string[]) => move(ids, "inbox", "mail.feedback.notSpam"),
      unsnooze: (ids: string[]) => move(ids, "inbox", "mail.feedback.movedToInbox"),
      deleteForever: (ids: string[]) => {
        remove(ids);
        showSnackbar({ message: t("mail.feedback.deletedForever", { count: ids.length }) });
      },
      setRead: (ids: string[], read: boolean, silent = false) => {
        if (silent) return update(ids, { unread: !read });
        withUndo(
          t(read ? "mail.feedback.markedRead" : "mail.feedback.markedUnread", { count: ids.length }),
          () => update(ids, { unread: !read }),
        );
      },
      setStarred: (ids: string[], starred: boolean) => update(ids, { starred }),
      setImportant: (ids: string[], important: boolean) => update(ids, { important }),
      snooze: (ids: string[], date: Date) =>
        withUndo(t("mail.feedback.snoozed", { date: formatPresetTime(date) }), () =>
          update(ids, { folder: "snoozed", snoozedUntil: date.toISOString(), unread: false }),
        ),
      toggleLabel: (ids: string[], labelId: string, add: boolean) => {
        const label = useMailStore.getState().labels.find((l) => l.id === labelId);
        update(ids, (th) => ({
          labels: add
            ? Array.from(new Set([...th.labels, labelId]))
            : th.labels.filter((l) => l !== labelId),
        }));
        if (label) {
          showSnackbar({
            message: t(add ? "mail.labels.added" : "mail.labels.removed", { name: labelName(label, t) }),
          });
        }
      },
    };
  }, [update, remove, setThreads, showSnackbar]);
}

export type MailActions = ReturnType<typeof useMailActions>;

export interface OutgoingMail {
  to: MailContact[];
  cc?: MailContact[];
  bcc?: MailContact[];
  subject: string;
  body: string;
  quoted?: string;
  attachments?: MailAttachment[];
  scheduledFor?: Date;
  draftId?: string;
  labels?: string[];
}

export function useSendMail() {
  const upsert = useMailStore((s) => s.upsert);
  const remove = useMailStore((s) => s.remove);
  const setThreads = useMailStore((s) => s.setThreads);
  const showSnackbar = useMailStore((s) => s.showSnackbar);

  const send = React.useCallback(
    (mail: OutgoingMail, options: { onUndo?: () => void; onView?: (threadId: string) => void } = {}) => {
      const snapshot = useMailStore.getState().threads;
      const id = createId("thread");
      const thread: MailThread = {
        id,
        subject: mail.subject.trim(),
        folder: mail.scheduledFor ? "scheduled" : "sent",
        category: "primary",
        labels: mail.labels ?? [],
        starred: false,
        important: false,
        unread: false,
        scheduledFor: mail.scheduledFor?.toISOString(),
        messages: [
          {
            id: createId("msg"),
            from: ME,
            to: mail.to,
            cc: mail.cc?.length ? mail.cc : undefined,
            date: new Date().toISOString(),
            body: mail.body.trim(),
            quoted: mail.quoted,
            attachments: mail.attachments?.length ? mail.attachments : undefined,
          },
        ],
      };
      if (mail.draftId) remove([mail.draftId]);
      upsert(thread);
      showSnackbar({
        message: mail.scheduledFor
          ? t("mail.feedback.scheduled", { date: formatPresetTime(mail.scheduledFor) })
          : t("mail.feedback.sent"),
        undo: () => {
          setThreads(snapshot);
          options.onUndo?.();
        },
        action: options.onView ? { label: t("mail.actions.view"), onClick: () => options.onView?.(id) } : undefined,
      });
      return id;
    },
    [upsert, remove, setThreads, showSnackbar],
  );

  const saveDraft = React.useCallback(
    (mail: OutgoingMail & { draftId: string }) => {
      const existing = useMailStore.getState().threads.find((th) => th.id === mail.draftId);
      upsert({
        id: mail.draftId,
        subject: mail.subject.trim(),
        folder: "drafts",
        category: "primary",
        labels: existing?.labels ?? [],
        starred: existing?.starred ?? false,
        important: false,
        unread: false,
        messages: [
          {
            id: `${mail.draftId}-msg`,
            from: ME,
            to: mail.to,
            cc: mail.cc?.length ? mail.cc : undefined,
            date: new Date().toISOString(),
            body: mail.body,
            attachments: mail.attachments?.length ? mail.attachments : undefined,
          },
        ],
      });
    },
    [upsert],
  );

  return { send, saveDraft };
}
