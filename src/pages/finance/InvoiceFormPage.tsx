import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Plus, Save, Send, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { FormSection } from "@/components/ui/form-section";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import { useCreateInvoice } from "@/hooks/use-finance";
import { t, useT } from "@/i18n";
import { CLIENTS, invoiceTotals, type InvoiceStatus } from "@/lib/mock/finance";
import { formatNumber } from "@/lib/utils";
import { money, TODAY } from "./finance-labels";

const TERMS = { receipt: 0, net15: 15, net30: 30, net60: 60 } as const;
type Terms = keyof typeof TERMS;

const addDays = (isoDate: string, days: number) => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const createSchema = () =>
  z
    .object({
      clientId: z.string().min(1, t("finance.invoiceForm.validation.client")),
      issueDate: z.string().min(1, t("finance.invoiceForm.validation.date")),
      terms: z.enum(["receipt", "net15", "net30", "net60"]),
      dueDate: z.string().min(1, t("finance.invoiceForm.validation.date")),
      items: z
        .array(
          z.object({
            description: z.string().trim().min(1, t("finance.invoiceForm.validation.description")),
            quantity: z.coerce.number().min(1, t("finance.invoiceForm.validation.quantity")),
            rate: z.coerce.number().min(0, t("finance.invoiceForm.validation.rate")),
          }),
        )
        .min(1, t("finance.invoiceForm.validation.items")),
      taxPercent: z.coerce
        .number()
        .min(0, t("finance.invoiceForm.validation.tax"))
        .max(100, t("finance.invoiceForm.validation.tax")),
      discount: z.coerce.number().min(0, t("finance.invoiceForm.validation.discount")),
      notes: z.string().trim().max(500),
    })
    .refine((v) => v.dueDate >= v.issueDate, {
      path: ["dueDate"],
      message: t("finance.invoiceForm.validation.dueAfterIssue"),
    });

type FormValues = z.infer<ReturnType<typeof createSchema>>;

const EMPTY_ITEM = { description: "", quantity: 1, rate: 0 };

export default function InvoiceFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const { toast } = useToast();
  const createInvoice = useCreateInvoice();
  const schema = React.useMemo(() => createSchema(), []);
  const submitStatus = React.useRef<InvoiceStatus>("draft");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      clientId: "",
      issueDate: TODAY,
      terms: "net30",
      dueDate: addDays(TODAY, 30),
      items: [{ ...EMPTY_ITEM }],
      taxPercent: 8,
      discount: 0,
      notes: "Thank you for your business. Please include the invoice number with your payment.",
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const [clientId, issueDate, terms, items, taxPercent, discount] = useWatch({
    control,
    name: ["clientId", "issueDate", "terms", "items", "taxPercent", "discount"],
  });

  React.useEffect(() => {
    if (issueDate) setValue("dueDate", addDays(issueDate, TERMS[terms as Terms]), { shouldValidate: true });
  }, [issueDate, terms, setValue]);

  const totals = invoiceTotals({
    items: items.map((i, idx) => ({ id: String(idx), description: i.description, quantity: Number(i.quantity) || 0, rate: Number(i.rate) || 0 })),
    taxRate: (Number(taxPercent) || 0) / 100,
    discount: Number(discount) || 0,
    amountPaid: 0,
  });
  const client = CLIENTS.find((c) => c.id === clientId);

  const clientOptions = CLIENTS.map((c) => ({ value: c.id, label: `${c.company} — ${c.name}` }));
  const termOptions = (Object.keys(TERMS) as Terms[]).map((value) => ({
    value,
    label: t(`finance.invoiceForm.termsOptions.${value}`),
  }));

  const onSubmit = async (values: FormValues) => {
    try {
      const invoice = await createInvoice.mutateAsync({
        clientId: values.clientId,
        issueDate: values.issueDate,
        dueDate: values.dueDate,
        discount: values.discount,
        notes: values.notes,
        items: values.items.map((i, idx) => ({ ...i, id: `new-${idx}` })),
        taxRate: values.taxPercent / 100,
        status: submitStatus.current,
      });
      toast({
        title: t("finance.invoiceForm.toast.createdTitle"),
        description: t("finance.invoiceForm.toast.createdBody", { number: invoice.number }),
        tone: "success",
      });
      navigate(`/finance/invoices/${invoice.id}`);
    } catch {
      toast({ title: t("common.toast.error"), description: t("finance.invoiceForm.toast.error"), tone: "error" });
    }
  };

  const submitAs = (status: InvoiceStatus) => () => {
    submitStatus.current = status;
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/finance/invoices")}>
        <ArrowLeft className="size-4" />
        {t("finance.invoiceForm.back")}
      </Button>

      <PageHeader title={t("finance.invoiceForm.title")} description={t("finance.invoiceForm.description")} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardContent className="space-y-8 pt-6">
            <FormSection title={t("finance.invoiceForm.details")} description={t("finance.invoiceForm.detailsHint")}>
              <FormField
                label={t("finance.invoiceForm.client")}
                htmlFor="inv-client"
                required
                error={errors.clientId?.message}
              >
                <Select
                  id="inv-client"
                  options={clientOptions}
                  placeholder={t("finance.invoiceForm.clientPlaceholder")}
                  invalid={!!errors.clientId}
                  {...register("clientId")}
                />
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField label={t("finance.invoiceForm.issueDate")} htmlFor="inv-issue" required error={errors.issueDate?.message}>
                  <Input id="inv-issue" type="date" invalid={!!errors.issueDate} {...register("issueDate")} />
                </FormField>
                <FormField label={t("finance.invoiceForm.terms")} htmlFor="inv-terms">
                  <Select id="inv-terms" options={termOptions} {...register("terms")} />
                </FormField>
                <FormField label={t("finance.invoiceForm.dueDate")} htmlFor="inv-due" required error={errors.dueDate?.message}>
                  <Input id="inv-due" type="date" invalid={!!errors.dueDate} {...register("dueDate")} />
                </FormField>
              </div>
            </FormSection>

            <FormSection title={t("finance.invoiceForm.items")} description={t("finance.invoiceForm.itemsHint")}>
              <div className="hidden grid-cols-[1fr_5rem_7rem_7rem_2.25rem] gap-2 px-1 text-xs font-medium text-muted-foreground sm:grid">
                <span>{t("finance.invoiceForm.item")}</span>
                <span>{t("finance.invoiceForm.quantity")}</span>
                <span>{t("finance.invoiceForm.rate")}</span>
                <span className="text-end">{t("finance.invoiceForm.amount")}</span>
                <span />
              </div>
              <ul className="space-y-3">
                {fields.map((field, index) => {
                  const err = errors.items?.[index];
                  const line = (Number(items[index]?.quantity) || 0) * (Number(items[index]?.rate) || 0);
                  return (
                    <li
                      key={field.id}
                      className="grid grid-cols-2 gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_5rem_7rem_7rem_2.25rem] sm:items-start sm:border-0 sm:p-0"
                    >
                      <div className="col-span-2 sm:col-span-1">
                        <Input
                          aria-label={t("finance.invoiceForm.item")}
                          placeholder={t("finance.invoiceForm.itemPlaceholder")}
                          invalid={!!err?.description}
                          {...register(`items.${index}.description`)}
                        />
                        {err?.description && <p className="mt-1 text-xs text-destructive">{err.description.message}</p>}
                      </div>
                      <div>
                        <span className="mb-1 block text-xs text-muted-foreground sm:hidden">
                          {t("finance.invoiceForm.quantity")}
                        </span>
                        <Input
                          aria-label={t("finance.invoiceForm.quantity")}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          invalid={!!err?.quantity}
                          {...register(`items.${index}.quantity`)}
                        />
                        {err?.quantity && <p className="mt-1 text-xs text-destructive">{err.quantity.message}</p>}
                      </div>
                      <div>
                        <span className="mb-1 block text-xs text-muted-foreground sm:hidden">
                          {t("finance.invoiceForm.rate")}
                        </span>
                        <Input
                          aria-label={t("finance.invoiceForm.rate")}
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="0.01"
                          invalid={!!err?.rate}
                          {...register(`items.${index}.rate`)}
                        />
                        {err?.rate && <p className="mt-1 text-xs text-destructive">{err.rate.message}</p>}
                      </div>
                      <p className="numeric flex h-9 items-center text-sm font-medium sm:justify-end">
                        <span className="me-1 text-xs font-normal text-muted-foreground sm:hidden">
                          {t("finance.invoiceForm.amount")}:
                        </span>
                        {money(line)}
                      </p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="justify-self-end text-muted-foreground hover:text-destructive"
                        aria-label={t("finance.invoiceForm.removeItem")}
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                      >
                        <Trash2 />
                      </Button>
                    </li>
                  );
                })}
              </ul>
              {errors.items?.root?.message && <p className="text-xs text-destructive">{errors.items.root.message}</p>}
              <Button type="button" variant="outline" size="sm" onClick={() => append({ ...EMPTY_ITEM })}>
                <Plus /> {t("finance.invoiceForm.addItem")}
              </Button>
            </FormSection>

            <FormSection title={t("finance.invoiceForm.adjustments")}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label={t("finance.invoiceForm.taxRate")} htmlFor="inv-tax" error={errors.taxPercent?.message}>
                  <Input id="inv-tax" type="number" min={0} max={100} step="0.5" invalid={!!errors.taxPercent} {...register("taxPercent")} />
                </FormField>
                <FormField label={t("finance.invoiceForm.discount")} htmlFor="inv-discount" error={errors.discount?.message}>
                  <Input id="inv-discount" type="number" min={0} step="0.01" invalid={!!errors.discount} {...register("discount")} />
                </FormField>
              </div>
              <FormField label={t("finance.invoiceForm.notes")} htmlFor="inv-notes">
                <Textarea id="inv-notes" rows={3} placeholder={t("finance.invoiceForm.notesPlaceholder")} {...register("notes")} />
              </FormField>
            </FormSection>
          </CardContent>
        </Card>

        <div className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("finance.invoiceForm.summary")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted/40 p-3">
                <p className="text-xs font-medium text-muted-foreground">{t("finance.invoiceForm.billTo")}</p>
                {client ? (
                  <div className="mt-2 flex items-start gap-2.5">
                    <Avatar name={client.company} size="sm" />
                    <div className="min-w-0 text-sm">
                      <p className="font-medium">{client.company}</p>
                      <p className="text-xs text-muted-foreground">{client.name}</p>
                      <p className="break-all text-xs text-muted-foreground">{client.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">—</p>
                )}
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <dt>{t("finance.invoiceForm.subtotal")}</dt>
                  <dd className="numeric">{money(totals.subtotal)}</dd>
                </div>
                {Number(discount) > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <dt>{t("finance.invoiceForm.discount")}</dt>
                    <dd className="numeric">−{money(Number(discount))}</dd>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <dt>
                    {t("finance.invoiceForm.tax", {
                      rate: formatNumber((Number(taxPercent) || 0) / 100, { style: "percent", maximumFractionDigits: 1 }),
                    })}
                  </dt>
                  <dd className="numeric">{money(totals.tax)}</dd>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <dt>{t("finance.invoiceForm.total")}</dt>
                  <dd className="numeric">{money(totals.total)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button type="submit" loading={isSubmitting} onClick={submitAs("sent")}>
              {!isSubmitting && <Send />} {t("finance.invoiceForm.saveSend")}
            </Button>
            <Button type="submit" variant="outline" disabled={isSubmitting} onClick={submitAs("draft")}>
              <Save /> {t("finance.invoiceForm.saveDraft")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
