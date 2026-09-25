import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, PackagePlus, Save } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { FormSection } from "@/components/ui/form-section";
import { PageSpinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { useCreateProduct, useProduct, useUpdateProduct } from "@/hooks/use-data";
import { PRODUCT_CATEGORIES } from "@/lib/mock/products";
import { t, useT } from "@/i18n";
import { productCategoryOptions, productStatusOptions } from "./product-labels";

const createProductSchema = () =>
  z.object({
    name: z.string().trim().min(2, t("products.form.validation.nameMin")),
    sku: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,20}$/, t("products.form.validation.skuFormat")),
    category: z.enum(PRODUCT_CATEGORIES),
    price: z.coerce
      .number({ invalid_type_error: t("products.form.validation.priceRequired") })
      .min(0, t("products.form.validation.priceMin")),
    stock: z.coerce
      .number({ invalid_type_error: t("products.form.validation.stockRequired") })
      .int(t("products.form.validation.stockInt"))
      .min(0, t("products.form.validation.stockMin")),
    status: z.enum(["active", "draft", "archived"]),
    description: z.string().trim().max(500, t("products.form.validation.descriptionMax")),
    tags: z.string().trim(),
  });

type ProductFormValues = z.infer<ReturnType<typeof createProductSchema>>;

const EMPTY_VALUES: ProductFormValues = {
  name: "",
  sku: "",
  category: "Electronics",
  price: 0,
  stock: 0,
  status: "draft",
  description: "",
  tags: "",
};

const parseTags = (tags: string) =>
  Array.from(
    new Set(
      tags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  );

export default function ProductFormPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: existing, isLoading } = useProduct(id ?? "");
  const productSchema = React.useMemo(() => createProductSchema(), []);
  const categoryOptions = React.useMemo(() => productCategoryOptions(), []);
  const statusOptions = React.useMemo(() => productStatusOptions(), []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: EMPTY_VALUES,
  });

  React.useEffect(() => {
    if (!existing) return;
    reset({
      name: existing.name,
      sku: existing.sku,
      category: (PRODUCT_CATEGORIES as readonly string[]).includes(existing.category)
        ? (existing.category as ProductFormValues["category"])
        : "Accessories",
      price: existing.price,
      stock: existing.stock,
      status: existing.status,
      description: existing.description,
      tags: existing.tags.join(", "),
    });
  }, [existing, reset]);

  const backTo = isEdit ? `/products/${id}` : "/products";
  const pending = createProduct.isPending || updateProduct.isPending;

  const onSubmit = async ({ tags, ...values }: ProductFormValues) => {
    const data = { ...values, tags: parseTags(tags) };
    try {
      if (isEdit && id) {
        await updateProduct.mutateAsync({ id, data });
        toast({
          title: t("products.form.toast.updatedTitle"),
          description: t("products.form.toast.updatedDescription", { name: values.name }),
          tone: "success",
        });
        navigate(`/products/${id}`);
      } else {
        const product = await createProduct.mutateAsync(data);
        toast({
          title: t("products.form.toast.createdTitle"),
          description: t("products.form.toast.createdDescription", { name: values.name }),
          tone: "success",
        });
        navigate(`/products/${product.id}`);
      }
    } catch {
      toast({
        title: t("common.toast.error"),
        description: isEdit
          ? t("products.form.toast.updateFailed")
          : t("products.form.toast.createFailed"),
        tone: "error",
      });
    }
  };

  if (isEdit && isLoading) return <PageSpinner />;

  if (isEdit && !existing) {
    return (
      <Card>
        <EmptyState
          title={t("products.form.notFoundTitle")}
          description={t("products.form.notFoundDescription")}
          action={
            <Button variant="outline" size="sm" onClick={() => navigate("/products")}>
              <ArrowLeft className="size-4" /> {t("products.backToList")}
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate(backTo)}>
        <ArrowLeft className="size-4" />
        {isEdit ? t("products.backToProduct") : t("products.backToList")}
      </Button>

      <PageHeader
        title={
          isEdit
            ? t("products.form.editTitle", {
                name: existing?.name ?? t("products.list.columns.product"),
              })
            : t("products.form.createTitle")
        }
        description={
          isEdit ? t("products.form.editDescription") : t("products.form.createDescription")
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              {t("products.form.cardTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <FormSection
              title={t("products.form.general.title")}
              description={t("products.form.general.description")}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  label={t("products.form.fields.name")}
                  htmlFor="product-name"
                  required
                  error={errors.name?.message}
                >
                  <Input
                    id="product-name"
                    placeholder={t("products.form.fields.namePlaceholder")}
                    invalid={!!errors.name}
                    {...register("name")}
                  />
                </FormField>
                <FormField
                  label={t("products.form.fields.sku")}
                  htmlFor="product-sku"
                  required
                  error={errors.sku?.message}
                  hint={t("products.form.fields.skuHint")}
                >
                  <Input
                    id="product-sku"
                    placeholder="WMP-009"
                    autoCapitalize="characters"
                    className="font-mono uppercase"
                    invalid={!!errors.sku}
                    {...register("sku")}
                  />
                </FormField>
              </div>
              <FormField
                label={t("products.form.fields.description")}
                htmlFor="product-description"
                error={errors.description?.message}
              >
                <Textarea
                  id="product-description"
                  rows={4}
                  placeholder={t("products.form.fields.descriptionPlaceholder")}
                  invalid={!!errors.description}
                  {...register("description")}
                />
              </FormField>
              <FormField
                label={t("products.form.fields.tags")}
                htmlFor="product-tags"
                hint={t("products.form.fields.tagsHint")}
              >
                <Input
                  id="product-tags"
                  placeholder={t("products.form.fields.tagsPlaceholder")}
                  {...register("tags")}
                />
              </FormField>
            </FormSection>

            <FormSection
              title={t("products.form.pricing.title")}
              description={t("products.form.pricing.description")}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <FormField
                  label={t("products.form.fields.price")}
                  htmlFor="product-price"
                  required
                  error={errors.price?.message}
                >
                  <Input
                    id="product-price"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    invalid={!!errors.price}
                    {...register("price")}
                  />
                </FormField>
                <FormField
                  label={t("products.form.fields.stock")}
                  htmlFor="product-stock"
                  required
                  error={errors.stock?.message}
                >
                  <Input
                    id="product-stock"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step="1"
                    invalid={!!errors.stock}
                    {...register("stock")}
                  />
                </FormField>
                <FormField
                  label={t("products.form.fields.category")}
                  htmlFor="product-category"
                  required
                  error={errors.category?.message}
                >
                  <Select
                    id="product-category"
                    options={categoryOptions}
                    {...register("category")}
                  />
                </FormField>
                <FormField
                  label={t("products.form.fields.status")}
                  htmlFor="product-status"
                  required
                  error={errors.status?.message}
                >
                  <Select id="product-status" options={statusOptions} {...register("status")} />
                </FormField>
              </div>
            </FormSection>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(backTo)}>
            {t("common.actions.cancel")}
          </Button>
          <Button type="submit" loading={isSubmitting || pending} disabled={isEdit && !isDirty}>
            {!pending &&
              (isEdit ? <Save className="size-4" /> : <PackagePlus className="size-4" />)}
            {isEdit
              ? pending
                ? t("products.form.saving")
                : t("common.actions.saveChanges")
              : pending
                ? t("products.form.creating")
                : t("products.form.create")}
          </Button>
        </div>
      </form>
    </div>
  );
}
