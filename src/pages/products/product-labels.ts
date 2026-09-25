import { t, type TKey } from "@/i18n";
import { PRODUCT_CATEGORIES, type Product } from "@/lib/mock/products";

export const PRODUCT_STATUSES: Product["status"][] = ["active", "draft", "archived"];

export const productStatusLabel = (status: string) => t(`common.status.${status}` as TKey);

export const productCategoryLabel = (category: string) =>
  (PRODUCT_CATEGORIES as readonly string[]).includes(category)
    ? t(`products.categories.${category}` as TKey)
    : category;

export const productStatusOptions = () =>
  PRODUCT_STATUSES.map((value) => ({ label: productStatusLabel(value), value }));

export const productCategoryOptions = () =>
  PRODUCT_CATEGORIES.map((value) => ({ label: productCategoryLabel(value), value }));
