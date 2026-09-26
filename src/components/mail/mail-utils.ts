import {
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Figma,
  File as FileIcon,
  type LucideIcon,
} from "lucide-react";
import type { TFunction } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/utils";
import {
  ME,
  type BuiltInLabelId,
  type MailCategory,
  type MailContact,
  type MailFolderView,
  type MailLabel,
  type MailMessage,
  type MailThread,
} from "@/lib/mock/mail";

export type MailView = MailFolderView | `label:${string}`;

export interface MailFilters {
  attachment: boolean;
  unread: boolean;
  starred: boolean;
  fromMe: boolean;
}

export const EMPTY_FILTERS: MailFilters = { attachment: false, unread: false, starred: false, fromMe: false };

export const PAGE_SIZE = 10;

/** For user content inside `dir="auto"` elements: keep the surrounding UI's alignment. */
export const BIDI = "[text-align:match-parent]";

export const isMe = (contact: MailContact) => contact.email === ME.email;

export const lastMessage = (thread: MailThread): MailMessage => thread.messages[thread.messages.length - 1];

export const threadDate = (thread: MailThread) => lastMessage(thread).date;

export const hasAttachments = (thread: MailThread) => thread.messages.some((m) => m.attachments?.length);

export function snippet(message: MailMessage): string {
  return message.body
    .split("\n")
    .map((line) => line.replace(/^- /, "").replace(/\*\*|__|\*/g, "").trim())
    .filter(Boolean)
    .join(" · ")
    .replace(/^(Hi|Hello|Hey)[^,.!]*[,.!]\s*·\s*/i, "");
}

export function labelName(label: MailLabel, t: TFunction): string {
  return label.name ?? t(`mail.labels.${label.id as BuiltInLabelId}`);
}

export function isTrashOrSpam(thread: MailThread) {
  return thread.folder === "trash" || thread.folder === "spam";
}

export function matchesView(thread: MailThread, view: MailView, category: MailCategory): boolean {
  if (view.startsWith("label:")) return thread.labels.includes(view.slice(6)) && !isTrashOrSpam(thread);
  if (view === "starred") return thread.starred && !isTrashOrSpam(thread);
  if (view === "inbox") return thread.folder === "inbox" && thread.category === category;
  return thread.folder === view;
}

export function matchesQuery(thread: MailThread, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    thread.subject.toLowerCase().includes(q) ||
    thread.messages.some(
      (m) =>
        m.from.name.toLowerCase().includes(q) ||
        m.from.email.toLowerCase().includes(q) ||
        m.to.some((r) => r.name.toLowerCase().includes(q)) ||
        m.body.toLowerCase().includes(q),
    )
  );
}

export function matchesFilters(thread: MailThread, filters: MailFilters): boolean {
  if (filters.attachment && !hasAttachments(thread)) return false;
  if (filters.unread && !thread.unread) return false;
  if (filters.starred && !thread.starred) return false;
  if (filters.fromMe && !thread.messages.some((m) => isMe(m.from))) return false;
  return true;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function formatListTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  if (startOfDay(date) === startOfDay(now)) return formatDate(date, { hour: "numeric", minute: "2-digit" });
  if (date.getFullYear() === now.getFullYear()) return formatDate(date, { month: "short", day: "numeric" });
  return formatDate(date, { year: "numeric", month: "short", day: "numeric" });
}

export function formatFullDate(iso: string): string {
  return formatDate(iso, { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function formatPresetTime(date: Date): string {
  const now = new Date();
  if (startOfDay(date) === startOfDay(now)) return formatDate(date, { hour: "numeric", minute: "2-digit" });
  return formatDate(date, { weekday: "short", hour: "numeric", minute: "2-digit" });
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return formatNumber(bytes / 1e9, { style: "unit", unit: "gigabyte", maximumFractionDigits: 1 });
  if (bytes >= 1e6) return formatNumber(bytes / 1e6, { style: "unit", unit: "megabyte", maximumFractionDigits: 1 });
  return formatNumber(Math.max(1, Math.round(bytes / 1e3)), { style: "unit", unit: "kilobyte" });
}

export const formatGb = (gb: number) => formatNumber(gb, { style: "unit", unit: "gigabyte", maximumFractionDigits: 1 });

export interface FileKind {
  ext: string;
  icon: LucideIcon;
  color: string;
  image: boolean;
}

export function fileKind(name: string): FileKind {
  const ext = (name.split(".").pop() ?? "").toLowerCase();
  switch (ext) {
    case "pdf":
      return { ext, icon: FileText, color: "var(--chart-8)", image: false };
    case "xlsx":
    case "csv":
      return { ext, icon: FileSpreadsheet, color: "var(--chart-3)", image: false };
    case "docx":
    case "doc":
      return { ext, icon: FileText, color: "var(--chart-1)", image: false };
    case "zip":
      return { ext, icon: FileArchive, color: "var(--chart-4)", image: false };
    case "fig":
      return { ext, icon: Figma, color: "var(--chart-7)", image: false };
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
      return { ext, icon: FileImage, color: "var(--chart-5)", image: true };
    default:
      return { ext, icon: FileIcon, color: "var(--chart-other)", image: false };
  }
}

const GRADIENTS = [
  ["var(--chart-1)", "var(--chart-7)"],
  ["var(--chart-2)", "var(--chart-5)"],
  ["var(--chart-3)", "var(--chart-1)"],
  ["var(--chart-4)", "var(--chart-2)"],
  ["var(--chart-7)", "var(--chart-5)"],
  ["var(--chart-6)", "var(--chart-3)"],
];

export function gradientFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  const [a, b] = GRADIENTS[Math.abs(hash) % GRADIENTS.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

export const tint = (color: string, amount = 14) => `color-mix(in srgb, ${color} ${amount}%, transparent)`;
export const ink = (color: string) => `color-mix(in srgb, ${color} 72%, hsl(var(--foreground)))`;

const withTime = (days: number, hour: number, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const daysUntil = (weekday: number, now: Date) => ((weekday - now.getDay() + 7) % 7) || 7;

export type SnoozePresetId = "laterToday" | "tomorrow" | "thisWeekend" | "nextWeekend" | "nextWeek";

export function snoozePresets(now = new Date()): { id: SnoozePresetId; date: Date }[] {
  const presets: { id: SnoozePresetId; date: Date }[] = [];
  const later = new Date(now);
  later.setHours(later.getHours() + 3, 0, 0, 0);
  if (later.getDate() === now.getDate() && later.getHours() < 21) presets.push({ id: "laterToday", date: later });
  presets.push({ id: "tomorrow", date: withTime(1, 8, now) });
  const weekend = now.getDay() === 0 || now.getDay() === 6;
  presets.push({ id: weekend ? "nextWeekend" : "thisWeekend", date: withTime(daysUntil(6, now), 8, now) });
  presets.push({ id: "nextWeek", date: withTime(daysUntil(1, now), 8, now) });
  return presets;
}

export type SchedulePresetId = "tomorrowMorning" | "tomorrowAfternoon" | "mondayMorning";

export function schedulePresets(now = new Date()): { id: SchedulePresetId; date: Date }[] {
  return [
    { id: "tomorrowMorning", date: withTime(1, 8, now) },
    { id: "tomorrowAfternoon", date: withTime(1, 13, now) },
    { id: "mondayMorning", date: withTime(daysUntil(1, now), 8, now) },
  ];
}

export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export type BodyBlock = { type: "p"; text: string } | { type: "list"; items: string[] };

export function parseBody(body: string): BodyBlock[] {
  return body
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .flatMap((chunk): BodyBlock[] => {
      const lines = chunk.split("\n");
      const blocks: BodyBlock[] = [];
      let para: string[] = [];
      let list: string[] = [];
      const flushPara = () => para.length && blocks.push({ type: "p", text: para.join("\n") });
      const flushList = () => list.length && blocks.push({ type: "list", items: list });
      for (const line of lines) {
        if (line.startsWith("- ")) {
          flushPara();
          para = [];
          list.push(line.slice(2));
        } else {
          flushList();
          list = [];
          para.push(line);
        }
      }
      flushPara();
      flushList();
      return blocks;
    });
}

export function participants(thread: MailThread, t: TFunction): string {
  const names: string[] = [];
  for (const m of thread.messages) {
    const name = isMe(m.from) ? t("mail.me") : m.from.name;
    if (!names.includes(name)) names.push(name);
  }
  if (names.length === 1) return names[0];
  return names.map((n) => n.split(" ")[0]).join(t("mail.separator"));
}

export function recipientNames(contacts: MailContact[], t: TFunction): string {
  return contacts.map((r) => (isMe(r) ? t("mail.me") : r.name.split(" ")[0])).join(t("mail.separator"));
}

export function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
