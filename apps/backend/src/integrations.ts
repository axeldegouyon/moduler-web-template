import type { IntegrationAdapters } from "@moduler/config";

/**
 * The email, marketing and analytics services this store can use besides those of Moduler
 * ("smtp" and "dittofeed"). The store config names the one it uses: `email.adapterKey`,
 * `marketing.adapterKey` and `analytics.sinks`. Each adapter implements an interface of
 * `@moduler/config`: `TransactionalMailer`, `MarketingGateway` or `EventSink`.
 *
 * To change the words of the emails sent by SMTP, install `smtp` again with your own:
 * `mailers: { smtp: (context) => new SmtpMailer(context, { en: { order_placed: { … } } }) }`.
 */
export const integrations: IntegrationAdapters = {
  mailers: {},
  marketing: {},
  sinks: {},
};
