import "./src/env";
import { defineConfig } from "@medusajs/framework/utils";
import { modulerMedusaConfig } from "@modulerjs/medusa-plugin/config/medusa";
import config from "@store/settings";
import { reportError } from "./src/error-tracker";
import { integrations } from "./src/integrations";
import { supplierAdapters } from "./src/suppliers";

export default defineConfig(
  modulerMedusaConfig({ config, supplierAdapters, integrations, onError: reportError }),
);
