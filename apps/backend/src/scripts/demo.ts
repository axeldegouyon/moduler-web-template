import { join } from "node:path";
import type { ExecArgs } from "@medusajs/framework/types";
import { importCatalogFile } from "@modulerjs/medusa-plugin/services/store/import";
import { root } from "../env";

/**
 * Fill an empty store with the sample products of `demo/`. A store that already sells
 * something is left as it is.
 *
 * @param args Medusa's container.
 * @throws If the sample products cannot be imported.
 */
export default async function demo({ container }: ExecArgs): Promise<void> {
  const report = await importCatalogFile(container, join(root, "demo/catalog.json"), {
    onlyWhenEmpty: true,
  });
  container
    .resolve("logger")
    .info(report ? `Sample products: ${report.created}` : "The store has products: none was added");
}
