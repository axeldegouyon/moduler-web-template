import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { catalogSeedSchema, storeVariables, translationFor } from "@moduler/config";
import catalog from "./catalog.json" with { type: "json" };
import { storeMessages } from "./messages/index.ts";
import config from "./store.config.ts";

test("every language has the same texts", () => {
  const expected = Object.keys(storeMessages(config.defaultLocale)).sort();
  for (const locale of config.locales) {
    assert.deepEqual(Object.keys(storeMessages(locale)).sort(), expected, locale);
  }
});

/** The catalog as the seed imports it, with whole addresses for its pictures. */
const seed = catalogSeedSchema.parse({
  ...catalog,
  products: catalog.products.map((product) => ({
    ...product,
    images: product.images.map((image) => new URL(image, "https://example.com").href),
  })),
});

test("every product is translated in every language", () => {
  for (const locale of config.locales.filter((entry) => entry !== config.defaultLocale)) {
    const words = translationFor(seed.words, locale) ?? {};
    for (const category of seed.categories) {
      assert.ok(
        translationFor(category.translations, locale)?.name,
        `${category.handle} ${locale}`,
      );
    }
    for (const product of seed.products) {
      const texts = translationFor(product.translations, locale);
      assert.ok(texts?.title && texts.description, `${product.handle} ${locale}`);
      const options = product.variants.flatMap((variant) => Object.entries(variant.options).flat());
      const used = [...options, ...product.variants.map((variant) => variant.title)];
      // An option that nobody named is not shown.
      for (const word of used.filter((entry) => options.length === 0 || entry)) {
        assert.ok(words[word], `"${word}" in ${locale}`);
      }
    }
  }
});

test("every setting can come from the environment, also with Docker", () => {
  const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const names = storeVariables().map(({ name }) => name);
  const listed = (file: string, pattern: RegExp) =>
    new Set([...read(file).matchAll(pattern)].map((match) => match[1]!));
  const example = listed(".env.example", /^#? ?(STORE_[A-Z0-9_]+)=/gm);
  const container = listed("infra/settings.yaml", /^ +(STORE_[A-Z0-9_]+):/gm);
  assert.deepEqual(
    names.filter((name) => !example.has(name)),
    [],
    "missing in .env.example",
  );
  assert.deepEqual(names, [...container], "infra/settings.yaml");
});

test("the catalog is complete", () => {
  const currencies = config.regions.map((region) => region.currency);
  for (const { sku, prices } of seed.products.flatMap((product) => product.variants)) {
    for (const currency of currencies)
      assert.ok(prices[currency], `${sku} has a ${currency} price`);
  }
});
