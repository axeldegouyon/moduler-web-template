import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { ExecArgs } from "@medusajs/framework/types";
import { setupStore } from "@modulerjs/medusa-plugin/services/store/setup";

/**
 * Apply the store config to the database: regions, taxes, languages and shipping options. It
 * runs at every deployment, and never touches a product.
 *
 * @param args Medusa's container.
 * @throws If the config cannot be applied.
 */
export default async function configure({ container }: ExecArgs): Promise<void> {
  const { publishableKey } = await setupStore(container);
  // The storefront reads its key from this file, so nobody has to copy it.
  const file = resolve(process.env.PUBLISHABLE_KEY_FILE ?? "../../.store/publishable-key");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, publishableKey);
  container.resolve("logger").info("The store config is applied");
}
