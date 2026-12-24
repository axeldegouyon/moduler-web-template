import { store } from "@/lib/storefront";

/** The only API the browser calls; the backend stays out of its reach. */
export { handler as DELETE, handler as GET, handler as POST };

const handler = store.handleApi;
