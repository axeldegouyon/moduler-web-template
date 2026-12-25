import { Checkout } from "@modulerjs/storefront-kit";
import { loadPage, paymentMethods, privateMetadata } from "@/lib/pages";

export const generateMetadata = privateMetadata("/checkout", "checkout.title");

/** The checkout, on one page and without an account. */
export default async function CheckoutPage(props: PageProps<"/[locale]/checkout">) {
  const { t } = await loadPage(props);
  return (
    <>
      <h1>{t("checkout.title")}</h1>
      <Checkout paymentMethods={paymentMethods()} termsPath="/terms" />
    </>
  );
}
