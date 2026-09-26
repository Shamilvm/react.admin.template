import * as React from "react";
import { Bold, Italic, Link, List, Paperclip, Smile, Underline, X } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { BIDI, createId, fileKind, formatBytes, tint } from "./mail-utils";
import { IconButton, MenuButton } from "./mail-menu";

export interface Upload {
  id: string;
  name: string;
  size: number;
  progress: number;
}

const MOCK_FILES: [string, number][] = [
  ["Q4-roadmap.pdf", 1_820_000],
  ["Budget-summary.xlsx", 264_000],
  ["Meeting-notes.docx", 118_000],
  ["Screenshot-2026-09-26.png", 940_000],
  ["Assets-export.zip", 12_400_000],
  ["Wireframes.fig", 6_300_000],
];

export function useUploads(initial: Upload[] = []) {
  const [uploads, setUploads] = React.useState<Upload[]>(initial);
  const timers = React.useRef(new Map<string, number>());

  React.useEffect(() => {
    const map = timers.current;
    return () => map.forEach((id) => window.clearInterval(id));
  }, []);

  const add = React.useCallback(() => {
    const [name, size] = MOCK_FILES[Math.floor(Math.random() * MOCK_FILES.length)];
    const id = createId("upload");
    setUploads((prev) => [...prev, { id, name, size, progress: 0 }]);
    const timer = window.setInterval(() => {
      setUploads((prev) =>
        prev.map((u) => (u.id === id ? { ...u, progress: Math.min(100, u.progress + 8 + Math.random() * 18) } : u)),
      );
    }, 180);
    timers.current.set(id, timer);
    window.setTimeout(() => {
      window.clearInterval(timer);
      timers.current.delete(id);
      setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, progress: 100 } : u)));
    }, 2200);
  }, []);

  const remove = React.useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) window.clearInterval(timer);
    setUploads((prev) => prev.filter((u) => u.id !== id));
  }, []);

  return { uploads, add, remove, setUploads };
}

export function UploadList({ uploads, onRemove, className }: { uploads: Upload[]; onRemove: (id: string) => void; className?: string }) {
  const t = useT();
  if (!uploads.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {uploads.map((u) => {
        const kind = fileKind(u.name);
        const done = u.progress >= 100;
        return (
          <li
            key={u.id}
            className="relative flex w-full max-w-[15rem] items-center gap-2 overflow-hidden rounded-lg border bg-card py-1.5 pe-1 ps-2 sm:w-auto"
            aria-label={done ? u.name : t("mail.composer.uploading", { name: u.name })}
          >
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-md"
              style={{ backgroundColor: tint(kind.color, 16), color: kind.color }}
            >
              <kind.icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p dir="auto" className={cn(BIDI, "truncate text-xs font-medium")}>
                {u.name}
              </p>
              <p className="numeric text-[10px] text-muted-foreground">{formatBytes(done ? u.size : (u.size * u.progress) / 100)}</p>
            </div>
            <button
              type="button"
              onClick={() => onRemove(u.id)}
              aria-label={t("mail.composer.removeAttachment", { name: u.name })}
              className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
            {!done && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-muted">
                <span
                  className="block h-full bg-primary transition-[width] duration-200"
                  style={{ width: `${u.progress}%` }}
                  role="progressbar"
                  aria-valuenow={Math.round(u.progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const EMOJIS = ["😀", "😂", "😊", "😍", "🤔", "😅", "😎", "🙌", "👍", "👏", "🙏", "💪", "🎉", "🔥", "✨", "❤️", "✅", "🚀", "💡", "📎", "📅", "☕", "🍕", "👀"];

export function FormatToolbar({
  textareaRef,
  value,
  onChange,
  onAttach,
  onMenuOpenChange,
  className,
}: {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  value: string;
  onChange: (value: string) => void;
  onAttach: () => void;
  onMenuOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const t = useT();

  const apply = (transform: (selected: string) => { text: string; cursor?: [number, number] }) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const { text, cursor } = transform(value.slice(start, end));
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const [a, b] = cursor ?? [start + text.length, start + text.length];
      el.setSelectionRange(start + a, start + b);
    });
  };

  const wrap = (marker: string) =>
    apply((sel) => ({ text: `${marker}${sel}${marker}`, cursor: [marker.length, marker.length + sel.length] }));

  const tools: { key: string; label: string; icon: React.ReactNode; run: () => void; className?: string }[] = [
    { key: "bold", label: t("mail.composer.format.bold"), icon: <Bold />, run: () => wrap("**") },
    { key: "italic", label: t("mail.composer.format.italic"), icon: <Italic />, run: () => wrap("*") },
    { key: "underline", label: t("mail.composer.format.underline"), icon: <Underline />, run: () => wrap("__"), className: "hidden min-[400px]:inline-flex" },
    {
      key: "list",
      label: t("mail.composer.format.list"),
      icon: <List />,
      run: () =>
        apply((sel) => {
          const text = (sel || "").split("\n").map((l) => `- ${l}`).join("\n");
          const prefix = value.length && !value.endsWith("\n") && !sel ? "\n" : "";
          return { text: prefix + text };
        }),
    },
    {
      key: "link",
      label: t("mail.composer.format.link"),
      icon: <Link />,
      run: () =>
        apply((sel) =>
          sel ? { text: `[${sel}](https://)`, cursor: [sel.length + 3, sel.length + 11] } : { text: "https://" },
        ),
      className: "hidden sm:inline-flex",
    },
  ];

  return (
    <div role="toolbar" aria-label={t("mail.composer.format.toolbar")} className={cn("flex items-center", className)}>
      {tools.map((tool) => (
        <IconButton key={tool.key} label={tool.label} onClick={tool.run} className={cn("size-8", tool.className)}>
          {tool.icon}
        </IconButton>
      ))}
      <IconButton label={t("mail.composer.attach")} onClick={onAttach} className="size-8">
        <Paperclip />
      </IconButton>
      <MenuButton label={t("mail.composer.format.emoji")} icon={<Smile />} onOpenChange={onMenuOpenChange}>
        {(close) => (
          <div className="grid w-56 grid-cols-6 gap-0.5 p-1">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  close();
                  apply(() => ({ text: emoji }));
                }}
                className="flex size-8 items-center justify-center rounded-md text-lg hover:bg-accent"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </MenuButton>
    </div>
  );
}
