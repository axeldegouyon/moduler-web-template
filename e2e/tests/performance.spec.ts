import { chromium, expect, type Page, test } from "@playwright/test";
import lighthouse from "lighthouse";

/** The limits of a page on a mid-range phone with a slow connection. */
const BUDGET = {
  "largest-contentful-paint": 2300,
  "cumulative-layout-shift": 0.1,
  "total-blocking-time": 200,
};
const MAX_THIRD_PARTY_BYTES = 200_000;
const MAX_INTERACTION_MS = 200;
const PORT = 9333;

test.describe.configure({ mode: "serial", timeout: 90_000 });

for (const path of ["/en", "/en/categories/tableware", "/en/products/stoneware-mug"]) {
  test(`${path} loads within the budget`, async ({ baseURL }) => {
    const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
    try {
      // The first visit builds the page; customers get the kept one.
      await fetch(new URL(path, baseURL));
      const result = await lighthouse(new URL(path, baseURL).href, {
        port: PORT,
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
        logLevel: "error",
      });
      const { audits, categories } = result!.lhr;
      const measured = Object.fromEntries(
        Object.keys(BUDGET).map((id) => [id, audits[id]?.numericValue ?? Infinity]),
      );
      console.log(path, measured, {
        scores: Object.values(categories).map(({ id, score }) => `${id} ${score}`),
      });
      for (const [id, limit] of Object.entries(BUDGET)) {
        expect(measured[id], id).toBeLessThan(limit);
      }
      expect(categories.accessibility?.score).toBeGreaterThanOrEqual(0.95);
      const { items = [] } = (audits["network-requests"]?.details ?? {}) as {
        items?: { url: string; transferSize: number }[];
      };
      const thirdParty = items
        .filter(
          ({ url }) => url.startsWith("http") && new URL(url).origin !== new URL(baseURL!).origin,
        )
        .reduce((sum, { transferSize }) => sum + transferSize, 0);
      expect(thirdParty).toBeLessThan(MAX_THIRD_PARTY_BYTES);
    } finally {
      await browser.close();
    }
  });
}

/** @param page A page. @returns The longest time an interaction took so far, in milliseconds. */
const slowestInteraction = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let slowest = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) slowest = Math.max(slowest, entry.duration);
        }).observe({
          type: "event",
          buffered: true,
          durationThreshold: 16,
        } as PerformanceObserverInit);
        setTimeout(() => resolve(slowest), 500);
      }),
  );

test("a product answers quickly on a phone four times slower", async ({ page }) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto("/en/products/stoneware-mug");
  await page.getByRole("button", { name: "Refuse" }).click();
  await page.getByText("Slate", { exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toBeVisible();
  expect(await slowestInteraction(page)).toBeLessThan(MAX_INTERACTION_MS);
});
