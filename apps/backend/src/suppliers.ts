import type { SupplierGatewayFactory } from "@modulerjs/config";
import { SandboxSupplierAdapter } from "@modulerjs/supplier-testkit";
import catalog from "@store/demo/catalog.json";

/**
 * The suppliers this store can use; `supplier.adapterKey` in the store config picks one. A
 * real supplier is an adapter that implements `SupplierGateway` and passes the contract tests
 * of `@modulerjs/supplier-testkit`. "manual" is built in: orders wait for an operator.
 */
export const supplierAdapters: Readonly<Record<string, SupplierGatewayFactory>> = {
  /**
   * Simulates a supplier, for development only: its orders move on by themselves, in the
   * memory of one process. A restart forgets them, and a separate worker does not share them.
   */
  sandbox: ({ config }) =>
    new SandboxSupplierAdapter({
      callbackSecret: process.env.SANDBOX_CALLBACK_SECRET ?? "sandbox",
      countries: config.regions.flatMap((region) => region.countries),
      catalog: catalog.products.flatMap((product) =>
        product.variants.flatMap((variant) =>
          "supplier" in variant && variant.supplier
            ? {
                supplierSku: variant.supplier.sku,
                unitCost: {
                  amount: variant.supplier.unitCost,
                  currencyCode: variant.supplier.currency,
                },
                stock: 100,
              }
            : [],
        ),
      ),
    }),
};
