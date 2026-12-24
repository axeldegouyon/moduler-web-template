"use client";

import type { TrackerFactory } from "@moduler/storefront-kit";

/**
 * The analytics tools this store can use besides Umami; `analytics.adapterKey` in the store
 * config picks one. Each factory returns objects that implement `Tracker`, and the origins they
 * need are listed in `analytics.origins`.
 */
export const trackers: Readonly<Record<string, TrackerFactory>> = {};
