"use client";

import { useStore } from "@modulerjs/storefront-kit";
import Link from "next/link";
import type { ThemeText } from "@/lib/texts";

/** A page that does not exist. */
export default function NotFound() {
  const { href, t: write } = useStore();
  const t = write as ThemeText;
  return (
    <div className="narrow">
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <Link href={href("/")} className="mk-button">
        {t("common.home")}
      </Link>
    </div>
  );
}
