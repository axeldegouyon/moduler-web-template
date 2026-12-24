import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { ExecArgs } from "@medusajs/framework/types";
import { storeUrl } from "@moduler/config";
import { seedStore } from "@moduler/medusa-plugin/services/store/seed";
import config from "@store/settings";
import catalog from "@store/settings/catalog.json";

/**
 * Create the regions, taxes, shipping options and catalog of the store. It can run at every
 * deployment: what exists is updated, and nothing is deleted.
 *
 * @param args Medusa's container.
 * @throws If the catalog is not valid.
 */
export default async function seed({ container }: ExecArgs): Promise<void> {
  const { publishableKey, ...report } = await seedStore(container, {
    ...catalog,
    products: catalog.products.map((product) => ({
      ...product,
      // Pictures of `apps/storefront/public` are written as `/images/…` in the catalog.
      images: product.images.map((image) => new URL(image, storeUrl(config)).href),
    })),
  });
  // The storefront reads its key from this file, so nobody has to copy it.
  const file = resolve(process.env.PUBLISHABLE_KEY_FILE ?? "../../.store/publishable-key");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, publishableKey);
  container.resolve("logger").info(`The store is ready: ${JSON.stringify(report)}`);
}
