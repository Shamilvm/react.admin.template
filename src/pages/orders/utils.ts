import { t } from "@/i18n";

/** Formats raw payment values like "Visa *4242" for display; other values pass through unchanged. */
export function formatPaymentMethod(method: string): string {
  const match = /^(.+?)\s*\*(\d{4})$/.exec(method);
  return match ? t("orders.payment.card", { brand: match[1], last4: match[2] }) : method;
}
