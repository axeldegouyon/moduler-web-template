import { expect, type Page } from "@playwright/test";

export const EMAIL = "shopper@example.com";

/** @param page A page. Refuse the trackers, so that the banner does not cover the page. */
export async function refuseTrackers(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Refuse" }).click();
  await expect(page.getByRole("button", { name: "Refuse" })).toBeHidden();
}

/** @param page A page. @returns The names of the events the store accepts, as they come. */
export function recordEvents(page: Page): Set<string> {
  const names = new Set<string>();
  page.on("response", (response) => {
    if (!response.url().includes("/api/store/events") || !response.ok()) return;
    names.add(response.request().postDataJSON().name);
  });
  return names;
}

/** @param page A page. Put a mug in the cart, which opens it. */
export async function addMugToCart(page: Page): Promise<void> {
  await page.goto("/en/products/stoneware-mug");
  await refuseTrackers(page);
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toBeVisible();
}

/** @param page The checkout. Fill in who orders and where the parcel goes. */
export async function fillDetails(page: Page): Promise<void> {
  await page.getByLabel("Email", { exact: true }).fill(EMAIL);
  await page.getByLabel("First name").fill("Sample");
  await page.getByLabel("Last name").fill("Shopper");
  await page.getByLabel("Address", { exact: true }).fill("1 Sample Street");
  await page.getByLabel("Postal code").fill("75001");
  await page.getByLabel("City").fill("Paris");
  await page.getByLabel("Country", { exact: true }).selectOption("fr");
  await page.getByLabel("Phone, for the carrier").fill("+33100000000");
  await page.getByRole("button", { name: "Continue" }).click();
}

/**
 * Buy a mug as a guest.
 *
 * @param page A page.
 * @returns The order number.
 */
export async function buyMug(page: Page): Promise<string> {
  await addMugToCart(page);
  await page.getByRole("dialog").getByRole("link", { name: "Checkout" }).click();
  await fillDetails(page);
  await page.getByRole("button", { name: "Place a test order" }).click();
  await expect(page).toHaveURL(/\/en\/order-confirmed$/);
  const text = await page.getByText(/Your order number is/).innerText();
  return /\d+/.exec(text)![0];
}
