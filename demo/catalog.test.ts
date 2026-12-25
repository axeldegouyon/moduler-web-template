import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { catalogSeedSchema, translationFor } from "@modulerjs/config";
import config from "@store/settings";
import file from "./catalog.json" with { type: "json" };

const catalog = catalogSeedSchema.parse(file);

test("every product is translated in every language", () => {
  for (const locale of config.locales.filter((entry) => entry !== config.defaultLocale)) {
    const words = translationFor(catalog.words, locale) ?? {};
    for (const { handle, translations } of catalog.categories) {
      assert.ok(translationFor(translations, locale)?.name, `${handle} ${locale}`);
    }
    for (const product of catalog.products) {
      const texts = translationFor(product.translations, locale);
      assert.ok(texts?.title && texts.description, `${product.handle} ${locale}`);
      const options = product.variants.flatMap((variant) => Object.entries(variant.options).flat());
      for (const word of [...options, ...product.variants.map((variant) => variant.title)]) {
        assert.ok(words[word], `"${word}" in ${locale}`);
      }
    }
  }
});

test("every product has its pictures, and a price in every currency", () => {
  const currencies = config.regions.map((region) => region.currency);
  for (const { handle, images, variants } of catalog.products) {
    for (const image of images) {
      assert.ok(existsSync(new URL(image, import.meta.url)), `${handle}: ${image}`);
    }
    for (const { sku, prices } of variants) {
      for (const currency of currencies)
        assert.ok(prices[currency], `${sku} has a ${currency} price`);
    }
  }
});
