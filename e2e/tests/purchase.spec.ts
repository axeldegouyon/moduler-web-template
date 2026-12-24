import { expect, test } from "@playwright/test";
import { addMugToCart, buyMug, EMAIL, recordEvents } from "./shopper.ts";

test("a guest buys a product, follows the order and withdraws from it", async ({ page }) => {
  const recorded = recordEvents(page);
  const number = await buyMug(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thank you for your order");
  expect([...recorded]).toEqual([]);

  await test.step("the order is found with its number and email only", async () => {
    await page.goto("/en/order-status");
    await page.getByLabel("Order number").fill(number);
    await page.getByLabel("Email", { exact: true }).fill("somebody@example.com");
    await page.getByRole("button", { name: "Find my order" }).click();
    await expect(page.getByRole("alert").filter({ hasText: /\w/ })).toBeVisible();
    await page.getByLabel("Email", { exact: true }).fill(EMAIL);
    await page.getByRole("button", { name: "Find my order" }).click();
    await expect(page.getByText(`here is order ${number}`)).toBeVisible();
  });

  await test.step("the withdrawal takes two steps and is confirmed", async () => {
    await page.goto("/en/withdrawal");
    await page.getByLabel("Order number").fill(number);
    await page.getByLabel("Email", { exact: true }).fill(EMAIL);
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Sample Shopper");
    await page.getByLabel("Email for the confirmation").fill(EMAIL);
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Confirm withdrawal" }).click();
    await expect(page.getByRole("status").filter({ hasText: /withdrawal/i })).toBeVisible();
  });
});

test("the steps of a purchase are recorded for a visitor who agrees", async ({ page }) => {
  const recorded = recordEvents(page);
  await page.goto("/en");
  await page.getByRole("button", { name: "Accept" }).click();
  await page.goto("/en/products/stoneware-mug");
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await page.getByRole("dialog").getByRole("link", { name: "Checkout" }).click();
  // The order itself is recorded by the server, with the order.
  await expect
    .poll(() => [...recorded].sort())
    .toEqual(["cart.updated", "checkout.started", "product.viewed"]);
});

test("volume prices, quantities and removal change the cart", async ({ page }) => {
  await addMugToCart(page);
  const cart = page.getByRole("dialog");
  await cart.getByRole("button", { name: "Add one Stoneware mug" }).click();
  await expect(cart.getByText("€33.00").first()).toBeVisible();
  await cart.getByRole("button", { name: "Remove Stoneware mug" }).click();
  await expect(cart.getByText("Your cart is empty.")).toBeVisible();
});

test("an unknown code is refused with the reason", async ({ page }) => {
  await addMugToCart(page);
  await page.goto("/en/cart");
  await page.getByText("Promo or creator code").first().click();
  await page.getByRole("textbox", { name: "Promo or creator code" }).fill("NOPE");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("This code does not exist.")).toBeVisible();
});

test("the photos of a review are sent with it", async ({ page }) => {
  // Emails are not sent here, so the backend's answers to the link of one are simulated.
  await page.route("**/api/store/reviews/lookup*", (route) =>
    route.fulfill({ json: { lines: [{ id: "line_1", title: "Stoneware mug" }] } }),
  );
  let sent: { token: string; reviews: { rating: number; photos: string[] }[] } | undefined;
  await page.route(/\/api\/store\/reviews(\?.*)?$/, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ json: {} });
  });
  await page.goto("/en/review#token=sample");
  await page.getByRole("button", { name: "Refuse" }).click();
  await page.locator('input[type="radio"][value="5"]').check();
  await page.getByLabel("Your review", { exact: true }).fill("It keeps the coffee warm.");
  await page.getByLabel(/^Photos/).setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: Buffer.from("sample photo"),
  });
  await page.getByLabel("Name shown with your review").fill("Sample");
  await page.getByLabel(/^I agree that my review/).check();
  await page.getByRole("button", { name: "Send my review" }).click();
  await expect(page.getByText(/^Thank you\. Your review/)).toBeVisible();
  expect(sent).toMatchObject({
    token: "sample",
    reviews: [{ rating: 5, photos: [Buffer.from("sample photo").toString("base64")] }],
  });
  // The token must not stay in the address, where it could be shared.
  expect(new URL(page.url()).hash).toBe("");
});
