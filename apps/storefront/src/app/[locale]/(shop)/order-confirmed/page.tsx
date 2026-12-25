import { OrderConfirmation, RelatedProducts } from "@modulerjs/storefront-kit";
import { loadPage, privateMetadata } from "@/lib/pages";
import { store } from "@/lib/storefront";
import { UsageSteps } from "@/views/product";

export const generateMetadata = privateMetadata("/order-confirmed", "confirmation.title");

/** Thanks the customer, says how to use the products and suggests one that goes with them. */
export default async function OrderConfirmedPage(props: PageProps<"/[locale]/order-confirmed">) {
  const { locale, t } = await loadPage(props);
  const { products } = await store.catalog.listProducts(locale, { limit: 1 });
  return (
    <>
      <OrderConfirmation />
      <UsageSteps locale={locale} title={t("confirmation.howTitle")} />
      <RelatedProducts products={products} title={t("confirmation.next")} />
    </>
  );
}
