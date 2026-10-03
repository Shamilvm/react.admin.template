import * as React from "react";
import { ArrowDownWideNarrow, Check, Rocket, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Offcanvas } from "@/components/ui/offcanvas";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Popover, PopoverItem, PopoverLabel, PopoverSeparator } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useToast, type ToastTone } from "@/components/ui/toast";
import { useT, type TKey } from "@/i18n";
import { DemoLabel, Showcase, ShowcasePage } from "./showcase";

type ModalSize = "sm" | "md" | "lg" | "xl" | "full";
type PanelState = { side: "left" | "right"; size: "sm" | "md" | "lg" } | null;
type SortKey = "newest" | "oldest" | "name";

const TOAST_TONES: ToastTone[] = ["default", "success", "error", "warning", "info"];

export default function OverlaysPage() {
  const t = useT();
  const { toast } = useToast();
  const [modal, setModal] = React.useState<ModalSize | null>(null);
  const [panel, setPanel] = React.useState<PanelState>(null);
  const [confirm, setConfirm] = React.useState<"delete" | "publish" | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [popoverOpen, setPopoverOpen] = React.useState(false);
  const [sort, setSort] = React.useState<SortKey>("newest");
  const anchorRef = React.useRef<HTMLButtonElement>(null);

  const sections = [
    { id: "modals", title: t("uiKit.overlays.modals.title") },
    { id: "offcanvas", title: t("uiKit.overlays.offcanvas.title") },
    { id: "confirm", title: t("uiKit.overlays.confirm.title") },
    { id: "toasts", title: t("uiKit.overlays.toasts.title") },
    { id: "popover", title: t("uiKit.overlays.popover.title") },
  ];

  const runConfirm = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 800));
    setBusy(false);
    setConfirm(null);
    toast({ title: t("uiKit.overlays.done"), tone: "success" });
  };

  return (
    <ShowcasePage title={t("uiKit.overlays.title")} description={t("uiKit.overlays.description")} sections={sections}>
      <Showcase
        id="modals"
        title={t("uiKit.overlays.modals.title")}
        description={t("uiKit.overlays.modals.description")}
        className="flex flex-wrap gap-2"
        code={`
import { Modal } from "@/components/ui/modal";

<Modal
  open={open}
  onClose={() => setOpen(false)}
  size="md"
  title="Invite teammates"
  description="Send invitations by email."
  footer={<Button onClick={send}>Send invites</Button>}
>
  …
</Modal>`}
      >
        {(["sm", "md", "lg", "xl", "full"] as ModalSize[]).map((s) => (
          <Button key={s} variant={s === "md" ? "default" : "outline"} onClick={() => setModal(s)}>
            {t("uiKit.overlays.openModal", { size: s })}
          </Button>
        ))}
      </Showcase>

      <Showcase
        id="offcanvas"
        title={t("uiKit.overlays.offcanvas.title")}
        description={t("uiKit.overlays.offcanvas.description")}
        className="flex flex-wrap gap-2"
        code={`
import { Offcanvas } from "@/components/ui/offcanvas";

<Offcanvas open={open} onClose={close} side="right" size="md" title="Filters" footer={…}>
  …
</Offcanvas>`}
      >
        {([
          { side: "right", size: "sm" },
          { side: "right", size: "md" },
          { side: "right", size: "lg" },
          { side: "left", size: "md" },
        ] as const).map((p) => (
          <Button key={`${p.side}-${p.size}`} variant="outline" onClick={() => setPanel(p)}>
            {t("uiKit.overlays.openPanel", { side: p.side, size: p.size })}
          </Button>
        ))}
      </Showcase>

      <Showcase
        id="confirm"
        title={t("uiKit.overlays.confirm.title")}
        description={t("uiKit.overlays.confirm.description")}
        className="flex flex-wrap gap-2"
        code={`
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

<ConfirmDialog
  open={open}
  onClose={close}
  onConfirm={remove}
  tone="destructive"
  title="Delete project?"
  description="This can't be undone."
  confirmLabel="Delete"
  loading={pending}
/>`}
      >
        <Button variant="destructive" onClick={() => setConfirm("delete")}>
          <Trash2 /> {t("uiKit.overlays.deleteProject")}
        </Button>
        <Button onClick={() => setConfirm("publish")}>
          <Rocket /> {t("uiKit.overlays.publish")}
        </Button>
      </Showcase>

      <Showcase
        id="toasts"
        title={t("uiKit.overlays.toasts.title")}
        description={t("uiKit.overlays.toasts.description")}
        className="flex flex-wrap gap-2"
        code={`
import { useToast } from "@/components/ui/toast";

const { toast } = useToast();
toast({ title: "Invoice sent", description: "INV-2026-0149", tone: "success" });`}
      >
        {TOAST_TONES.map((tone) => (
          <Button
            key={tone}
            variant="outline"
            onClick={() =>
              toast({
                title: t(`uiKit.overlays.toastSamples.${tone}` as TKey),
                description: t("uiKit.overlays.toastSamples.body"),
                tone,
              })
            }
          >
            {tone}
          </Button>
        ))}
      </Showcase>

      <Showcase
        id="popover"
        title={t("uiKit.overlays.popover.title")}
        description={t("uiKit.overlays.popover.description")}
        code={`
import { Popover, PopoverItem, PopoverLabel } from "@/components/ui/popover";

const anchorRef = useRef<HTMLButtonElement>(null);
<Button ref={anchorRef} onClick={() => setOpen((o) => !o)}>Sort</Button>
<Popover open={open} onOpenChange={setOpen} anchorRef={anchorRef}>
  <PopoverLabel>Sort by</PopoverLabel>
  <PopoverItem active onClick={…}>Newest first</PopoverItem>
</Popover>`}
      >
        <Button ref={anchorRef} variant="outline" onClick={() => setPopoverOpen((o) => !o)} aria-expanded={popoverOpen}>
          <ArrowDownWideNarrow /> {t(`uiKit.overlays.sortOptions.${sort}`)}
        </Button>
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen} anchorRef={anchorRef} className="w-52" aria-label={t("uiKit.overlays.popoverLabel")}>
          <PopoverLabel>{t("uiKit.overlays.popoverLabel")}</PopoverLabel>
          {(["newest", "oldest", "name"] as SortKey[]).map((k) => (
            <PopoverItem
              key={k}
              active={sort === k}
              trailing={sort === k ? <Check /> : undefined}
              onClick={() => {
                setSort(k);
                setPopoverOpen(false);
              }}
            >
              {t(`uiKit.overlays.sortOptions.${k}`)}
            </PopoverItem>
          ))}
          <PopoverSeparator />
          <PopoverItem onClick={() => setPopoverOpen(false)}>{t("common.actions.reset")}</PopoverItem>
        </Popover>
      </Showcase>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        size={modal ?? "md"}
        title={t("uiKit.overlays.modalTitle")}
        description={t("uiKit.overlays.modalBody")}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModal(null)}>
              {t("common.actions.cancel")}
            </Button>
            <Button
              onClick={() => {
                setModal(null);
                toast({ title: t("uiKit.overlays.done"), tone: "success" });
              }}
            >
              {t("uiKit.overlays.send")}
            </Button>
          </div>
        }
      >
        <FormField label={t("uiKit.overlays.modalEmails")} htmlFor="kit-emails">
          <Textarea id="kit-emails" rows={4} placeholder="jane@acme.io, sam@acme.io" />
        </FormField>
      </Modal>

      <Offcanvas
        open={!!panel}
        onClose={() => setPanel(null)}
        side={panel?.side ?? "right"}
        size={panel?.size ?? "md"}
        title={t("uiKit.overlays.panelTitle")}
        description={t("uiKit.overlays.panelBody")}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPanel(null)}>
              {t("common.actions.reset")}
            </Button>
            <Button onClick={() => setPanel(null)}>{t("uiKit.overlays.apply")}</Button>
          </div>
        }
      >
        <div className="space-y-5">
          <FormField label={t("common.actions.search")} htmlFor="kit-search">
            <Input id="kit-search" placeholder="…" />
          </FormField>
          <div>
            <DemoLabel>{t("uiKit.tables.columns.status")}</DemoLabel>
            <div className="space-y-2">
              {(["active", "pending", "inactive"] as const).map((s) => (
                <Checkbox key={s} label={t(`common.status.${s}`)} defaultChecked={s !== "inactive"} />
              ))}
            </div>
          </div>
          <Switch label={t("uiKit.navigation.tabLabels.activity")} defaultChecked />
        </div>
      </Offcanvas>

      <ConfirmDialog
        open={confirm === "delete"}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        tone="destructive"
        title={t("uiKit.overlays.confirmDeleteTitle")}
        description={t("uiKit.overlays.confirmDeleteBody")}
        confirmLabel={t("common.actions.delete")}
        cancelLabel={t("common.actions.cancel")}
        loading={busy}
      />
      <ConfirmDialog
        open={confirm === "publish"}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        title={t("uiKit.overlays.confirmPublishTitle")}
        description={t("uiKit.overlays.confirmPublishBody")}
        confirmLabel={t("uiKit.overlays.publish")}
        cancelLabel={t("common.actions.cancel")}
        loading={busy}
      />
    </ShowcasePage>
  );
}
