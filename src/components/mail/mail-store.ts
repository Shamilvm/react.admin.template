import { create } from "zustand";
import {
  MAIL_LABELS,
  MAIL_THREADS,
  type MailLabel,
  type MailMessage,
  type MailThread,
  type RsvpResponse,
} from "@/lib/mock/mail";

export interface MailSnackbar {
  id: number;
  message: string;
  undo?: () => void;
  action?: { label: string; onClick: () => void };
}

type ThreadPatch = Partial<MailThread> | ((thread: MailThread) => Partial<MailThread>);

interface MailState {
  threads: MailThread[];
  labels: MailLabel[];
  snackbar: MailSnackbar | null;
  setThreads: (threads: MailThread[]) => void;
  update: (ids: string[], patch: ThreadPatch) => void;
  remove: (ids: string[]) => void;
  upsert: (thread: MailThread) => void;
  appendMessage: (threadId: string, message: MailMessage) => void;
  rsvp: (threadId: string, messageId: string, response: RsvpResponse) => void;
  addLabel: (label: MailLabel) => void;
  showSnackbar: (snackbar: Omit<MailSnackbar, "id">) => void;
  hideSnackbar: () => void;
}

export const useMailStore = create<MailState>((set) => ({
  threads: MAIL_THREADS,
  labels: MAIL_LABELS,
  snackbar: null,
  setThreads: (threads) => set({ threads }),
  update: (ids, patch) =>
    set((s) => ({
      threads: s.threads.map((t) =>
        ids.includes(t.id) ? { ...t, ...(typeof patch === "function" ? patch(t) : patch) } : t,
      ),
    })),
  remove: (ids) => set((s) => ({ threads: s.threads.filter((t) => !ids.includes(t.id)) })),
  upsert: (thread) =>
    set((s) => ({
      threads: s.threads.some((t) => t.id === thread.id)
        ? s.threads.map((t) => (t.id === thread.id ? thread : t))
        : [thread, ...s.threads],
    })),
  appendMessage: (threadId, message) =>
    set((s) => ({
      threads: s.threads.map((t) => (t.id === threadId ? { ...t, messages: [...t.messages, message] } : t)),
    })),
  rsvp: (threadId, messageId, response) =>
    set((s) => ({
      threads: s.threads.map((t) =>
        t.id !== threadId
          ? t
          : {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId && m.invite ? { ...m, invite: { ...m.invite, response } } : m,
              ),
            },
      ),
    })),
  addLabel: (label) => set((s) => ({ labels: [...s.labels, label] })),
  showSnackbar: (snackbar) => set({ snackbar: { ...snackbar, id: Date.now() } }),
  hideSnackbar: () => set({ snackbar: null }),
}));
