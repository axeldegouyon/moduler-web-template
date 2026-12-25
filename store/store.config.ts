import { defineStoreConfig } from "@modulerjs/config";
import { integrations } from "@store/settings/integrations";

/**
 * The store's config, read by the backend and the storefront. It holds no secret: where one
 * is needed, the config names the environment variable that holds it (see `.env.example`).
 *
 * Every value can also come from the environment, which wins: `STORE_IDENTITY_NAME` sets
 * `identity.name`. This way one image serves several stores.
 */
export default defineStoreConfig(
  {
    identity: {
      id: "sample-store",
      name: "Sample Store",
      // The host name customers type, without a protocol.
      domain: "localhost:3000",
      supportEmail: "support@example.com",
      legalEntity: {
        name: "Sample Company",
        address: "1 Example Street, 75001 Paris, France",
        country: "fr",
        // registrationNumber: "…", vatNumber: "…", // shown in the legal notice
      },
    },

    defaultLocale: "en",
    // Keep the languages you can answer customers in. Add `fr-BE` to sell in French to Belgium:
    // the country chooses the region.
    locales: ["en", "fr", "es", "de"],
    defaultRegion: "eu",
    regions: [
      {
        id: "eu",
        name: "Europe",
        currency: "eur",
        countries: ["fr", "be", "de", "es", "it", "nl"],
        defaultLocale: "en",
        vatRates: { fr: 20, be: 21, de: 19, es: 21, it: 22, nl: 21 },
      },
    ],
    payments: {
      // "system" places orders without money. Replace it with "stripe" and "paypal" before the
      // store opens. A region can have its own list, `paymentProviders`.
      providers: ["system"],
      // stripe: { publishableKey: "pk_test_…", paymentMethodConfiguration: "pmc_…" },
      // paypal: { clientId: "…", environment: "sandbox" },
      // payLaterMinimum: 50,
    },

    // "sandbox" is a simulated supplier; real ones are added in `apps/backend/src/suppliers.ts`.
    supplier: { adapterKey: "sandbox", name: "Sandbox supplier", shipFromCountry: "fr" },
    shipping: {
      price: { type: "pass_through" },
      freeOver: { eur: 60 },
      packagingAllowanceG: 100,
    },
    returns: { windowDays: 30 },

    // The services below are the integrations of `integrations.ts`. Settings can stay here while
    // another service is in use.
    // Who sends the emails: "smtp" (any email provider), "dittofeed", or "none".
    email: {
      adapterKey: "none",
      // smtp: { host: "smtp.example.com", user: "…" }, // the password is in SMTP_PASSWORD
      // dittofeed: { url: "http://dittofeed:3000", workspaceId: "…" },
    },
    // Who runs the marketing journeys: "dittofeed", or "none".
    marketing: {
      adapterKey: "none",
      // dittofeed: { url: "http://dittofeed:3000", workspaceId: "…", marketingGroupId: "…" }, // a new UUID
    },
    // What measures the visits and the advertising: "umami", "meta", "googleTag". The visitors
    // are asked only for the consent that these tools need.
    analytics: {
      adapterKeys: [],
      // umami: { scriptUrl: "https://stats.example.com/script.js", websiteId: "…" },
      // meta: { pixelId: "…" },
      // googleTag: { tagId: "AW-…", purchaseLabel: "…" },
    },
    flags: {
      reviews: true,
      affiliates: true,
      // These two need Stripe.
      oneClickBuy: false,
      subscriptions: false,
    },
  },
  integrations,
);
