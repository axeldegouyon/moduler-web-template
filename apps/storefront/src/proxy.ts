import { storeProxy } from "@modulerjs/storefront-kit/proxy";
import settings from "@store/settings";

/** Sends an address without a language to the visitor's own, and protects every page. */
export const proxy = storeProxy(settings, {
  isDevelopment: process.env.NODE_ENV === "development",
  imageHosts: (process.env.IMAGE_HOSTS ?? "").split(",").filter(Boolean),
});

/** Everything has a language, except the API, the pictures and the files of the root. */
export const config = { matcher: ["/((?!api/|_next/|static/|images/|[^/]+\\.[^/]+$).*)"] };
