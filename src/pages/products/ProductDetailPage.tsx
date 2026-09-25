import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, PackagePlus, Pencil, Star, Tag } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { DescriptionList } from "@/components/ui/description-list";
import { PageSpinner } from "@/components/ui/spinner";
import { useProduct, useUpdateProduct } from "@/hooks/use-data";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n";
import { productCategoryLabel, productStatusLabel } from "./product-labels";

const RESTOCK_QUANTITY = 50;

export default function ProductDetailPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const updateProduct = useUpdateProduct();

  const { data: product, isLoading } = useProduct(id || "");

  if (isLoading) {
    return <PageSpinner />;
  }

  if (!product) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/products")}>
          <ArrowLeft className="size-4" /> {t("products.backToList")}
        </Button>
        <div className="rounded-lg border p-12 text-center">
          <p className="text-base font-semibold">{t("products.detail.notFoundTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("products.detail.notFoundDescription")}
          </p>
        </div>
      </div>
    );
  }

  const handleRestock = async () => {
    try {
      const updated = await updateProduct.mutateAsync({
        id: product.id,
        data: { stock: product.stock + RESTOCK_QUANTITY },
      });
      toast({
        title: t("products.detail.toast.restockedTitle"),
        description: t("products.detail.toast.restockedDescription", {
          added: RESTOCK_QUANTITY,
          stock: updated.stock,
        }),
        tone: "success",
      });
    } catch {
      toast({
        title: t("common.toast.error"),
        description: t("products.detail.toast.restockFailed"),
        tone: "error",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="-ms-2" onClick={() => navigate("/products")}>
        <ArrowLeft className="size-4" />
        {t("products.backToList")}
      </Button>

      <PageHeader
        title={product.name}
        description={t("products.detail.subtitle", {
          sku: product.sku,
          date: formatDate(product.createdAt),
        })}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/products/${product.id}/edit`)}
            >
              <Pencil className="size-4" />
              {t("products.editProduct")}
            </Button>
            <Button size="sm" onClick={handleRestock} loading={updateProduct.isPending}>
              {!updateProduct.isPending && <PackagePlus className="size-4" />}
              {t("products.detail.restock", { count: RESTOCK_QUANTITY })}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Product Summary */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t("products.detail.information")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>

              <div className="pt-2">
                <DescriptionList
                  columns={2}
                  items={[
                    { term: t("products.detail.fields.id"), detail: product.id },
                    { term: t("products.detail.fields.sku"), detail: product.sku },
                    {
                      term: t("products.detail.fields.category"),
                      detail: productCategoryLabel(product.category),
                    },
                    {
                      term: t("products.detail.fields.status"),
                      detail: (
                        <StatusBadge
                          tone={
                            product.status === "active"
                              ? "success"
                              : product.status === "draft"
                                ? "warning"
                                : "muted"
                          }
                        >
                          {productStatusLabel(product.status)}
                        </StatusBadge>
                      ),
                    },
                    {
                      term: t("products.detail.fields.unitPrice"),
                      detail: (
                        <span className="font-semibold text-foreground">
                          {formatCurrency(product.price)}
                        </span>
                      ),
                    },
                    {
                      term: t("products.detail.fields.inventory"),
                      detail: t("products.stock.inWarehouse", { count: product.stock }),
                    },
                  ]}
                />
              </div>

              <div className="border-t pt-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {t("products.detail.assignedTags")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.tags.length === 0 && (
                    <span className="text-xs text-muted-foreground">
                      {t("products.detail.noTags")}
                    </span>
                  )}
                  {product.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="capitalize">
                      <Tag className="me-1 size-3" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Key Stats & Customer Feedback */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t("products.detail.ratings")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center rounded-xl bg-amber-500/10 p-3 text-amber-500">
                  <Star className="size-6 fill-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {product.reviews
                      ? t("products.detail.ratingValue", { rating: formatNumber(product.rating) })
                      : t("products.detail.noRatings")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {product.reviews
                      ? t("products.detail.basedOn", { count: product.reviews })
                      : t("products.detail.notReviewed")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t("products.detail.fulfillment")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList
                columns={1}
                items={[
                  {
                    term: t("products.detail.fulfillmentFields.bin"),
                    detail: t("products.detail.fulfillmentFields.binValue"),
                  },
                  {
                    term: t("products.detail.fulfillmentFields.packaging"),
                    detail: t("products.detail.fulfillmentFields.packagingValue"),
                  },
                  {
                    term: t("products.detail.fulfillmentFields.shipping"),
                    detail: t("products.detail.fulfillmentFields.shippingValue"),
                  },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
