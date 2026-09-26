import * as React from "react";
import { Download, Eye, ImageIcon, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useT } from "@/i18n";
import type { MailAttachment } from "@/lib/mock/mail";
import { cn } from "@/lib/utils";
import { BIDI, fileKind, formatBytes, gradientFor, tint } from "./mail-utils";
import { useMailStore } from "./mail-store";

function TileActions({ onPreview, onDownload, className }: { onPreview: () => void; onDownload: () => void; className?: string }) {
  const t = useT();
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={onPreview}
        aria-label={t("mail.actions.preview")}
        title={t("mail.actions.preview")}
        className="flex size-7 items-center justify-center rounded-md bg-card/90 text-foreground shadow-sm backdrop-blur hover:bg-card"
      >
        <Eye className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={onDownload}
        aria-label={t("mail.actions.download")}
        title={t("mail.actions.download")}
        className="flex size-7 items-center justify-center rounded-md bg-card/90 text-foreground shadow-sm backdrop-blur hover:bg-card"
      >
        <Download className="size-3.5" />
      </button>
    </div>
  );
}

export function MailAttachments({ attachments }: { attachments: MailAttachment[] }) {
  const t = useT();
  const showSnackbar = useMailStore((s) => s.showSnackbar);
  const [preview, setPreview] = React.useState<MailAttachment | null>(null);
  const total = attachments.reduce((sum, a) => sum + a.size, 0);
  const images = attachments.filter((a) => fileKind(a.name).image);
  const files = attachments.filter((a) => !fileKind(a.name).image);
  const download = (name: string) => showSnackbar({ message: t("mail.feedback.downloading", { name }) });

  return (
    <div className="mt-5 border-t pt-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <span className="numeric font-semibold">{t("mail.reader.attachments", { count: attachments.length })}</span>
          <span className="numeric text-muted-foreground">· {formatBytes(total)}</span>
          <span className="hidden items-center gap-1 text-success sm:inline-flex">
            <ShieldCheck className="size-3.5" />
            {t("mail.reader.scannedBy")}
          </span>
        </div>
        {attachments.length > 1 && (
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => download(t("mail.reader.attachments", { count: attachments.length }))}>
            <Download className="size-3.5" />
            {t("mail.actions.downloadAll")}
          </Button>
        )}
      </div>
      {files.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
          {files.map((a) => {
            const kind = fileKind(a.name);
            return (
              <li key={a.id} className="group relative flex items-center gap-3 rounded-lg border bg-card p-2.5 transition-colors hover:bg-muted/40">
                <span
                  className="flex size-10 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg"
                  style={{ backgroundColor: tint(kind.color, 16), color: kind.color }}
                >
                  <kind.icon className="size-4" />
                  <span className="text-[8px] font-bold uppercase leading-none">{kind.ext}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p dir="auto" className={cn(BIDI, "truncate text-xs font-medium")} title={a.name}>
                    {a.name}
                  </p>
                  <p className="numeric text-[10px] text-muted-foreground">{formatBytes(a.size)}</p>
                </div>
                <TileActions
                  onPreview={() => setPreview(a)}
                  onDownload={() => download(a.name)}
                  className="shrink-0 opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                />
              </li>
            );
          })}
        </ul>
      )}
      {images.length > 0 && (
        <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4", files.length > 0 && "mt-3")}>
          {images.map((a) => {
            const kind = fileKind(a.name);
            return (
              <li key={a.id} className="group relative overflow-hidden rounded-lg border">
                <button type="button" onClick={() => setPreview(a)} className="block w-full" aria-label={`${t("mail.actions.preview")} ${a.name}`}>
                  <div className="relative flex aspect-[4/3] items-center justify-center" style={{ background: gradientFor(a.name) }}>
                    <ImageIcon className="size-8 text-white/50" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
                  </div>
                </button>
                <div className="flex items-center gap-2 border-t bg-card px-2.5 py-2">
                  <kind.icon className="size-3.5 shrink-0" style={{ color: kind.color }} />
                  <div className="min-w-0 flex-1">
                    <p dir="auto" className={cn(BIDI, "truncate text-xs font-medium")}>
                      {a.name}
                    </p>
                    <p className="numeric text-[10px] text-muted-foreground">{formatBytes(a.size)}</p>
                  </div>
                </div>
                <TileActions
                  onPreview={() => setPreview(a)}
                  onDownload={() => download(a.name)}
                  className="absolute end-2 top-2 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                />
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={preview !== null}
        onClose={() => setPreview(null)}
        size="lg"
        title={preview?.name}
        description={preview ? formatBytes(preview.size) : undefined}
        footer={
          preview && (
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setPreview(null)}>
                {t("common.actions.close")}
              </Button>
              <Button
                onClick={() => {
                  download(preview.name);
                  setPreview(null);
                }}
                className="gap-1.5"
              >
                <Download />
                {t("mail.actions.download")}
              </Button>
            </div>
          )
        }
      >
        {preview && <AttachmentPreview attachment={preview} />}
      </Modal>
    </div>
  );
}

function AttachmentPreview({ attachment }: { attachment: MailAttachment }) {
  const kind = fileKind(attachment.name);
  if (kind.image) {
    return (
      <div className="relative flex aspect-video items-center justify-center rounded-lg" style={{ background: gradientFor(attachment.name) }}>
        <ImageIcon className="size-14 text-white/50" />
      </div>
    );
  }
  return (
    <div className="flex justify-center rounded-lg bg-muted/60 p-6">
      <div className="aspect-[8.5/11] w-full max-w-xs rounded-md bg-card p-6 shadow-card">
        <div className="mb-5 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md" style={{ backgroundColor: tint(kind.color, 16), color: kind.color }}>
            <kind.icon className="size-4" />
          </span>
          <div className="h-2.5 w-24 rounded-full bg-foreground/15" />
        </div>
        <div className="space-y-2">
          {[92, 100, 84, 96, 70, 0, 88, 100, 76, 94, 60].map((w, i) =>
            w === 0 ? <div key={i} className="h-3" /> : <div key={i} className="h-1.5 rounded-full bg-foreground/10" style={{ width: `${w}%` }} />,
          )}
        </div>
      </div>
    </div>
  );
}
