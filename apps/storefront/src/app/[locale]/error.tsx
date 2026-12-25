"use client";

import { useStore } from "@modulerjs/storefront-kit";
import type { ThemeText } from "@/lib/texts";

/** What a visitor sees when a page fails; the details stay in the server's logs. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useStore().t as ThemeText;
  return (
    <main id="content" className="narrow">
      <h1>{t("error.title")}</h1>
      <p>{t("error.text")}</p>
      <button type="button" className="mk-button" onClick={reset}>
        {t("error.retry")}
      </button>
    </main>
  );
}
