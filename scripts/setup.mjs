/**
 * Write `.env` from `.env.example`, with a random value for each secret of this store. A
 * file that exists only receives the variables it misses.
 *
 * Usage: npm run setup
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const target = join(root, ".env");

/** Secrets the store creates itself; the others come from a provider. */
const RANDOM = {
  hex: [
    "JWT_SECRET",
    "COOKIE_SECRET",
    "MODULER_SIGNING_SECRET",
    "MODULER_ENCRYPTION_KEY",
    "STOREFRONT_REVALIDATE_SECRET",
    "POSTGRES_PASSWORD",
    "MEDUSA_DB_PASSWORD",
    "UMAMI_DB_PASSWORD",
    "DITTOFEED_DB_PASSWORD",
    "REDIS_PASSWORD",
    "CLICKHOUSE_PASSWORD",
    "UMAMI_APP_SECRET",
    "UMAMI_TWO_FACTOR_KEY",
    "DITTOFEED_PASSWORD",
    "RESTIC_PASSWORD",
    "BACKUP_REPORT_TOKEN",
  ],
  base64: ["DITTOFEED_SECRET_KEY"],
};

const known = new Set(
  existsSync(target)
    ? [...readFileSync(target, "utf8").matchAll(/^#?\s*([A-Z0-9_]+)=/gm)].map((match) => match[1])
    : [],
);
const added = [];
const lines = readFileSync(join(root, ".env.example"), "utf8")
  .split("\n")
  .map((line) => {
    const name = /^([A-Z0-9_]+)=/.exec(line)?.[1];
    if (!name) return line;
    if (known.has(name)) return null;
    added.push(name);
    const encoding = Object.keys(RANDOM).find((key) => RANDOM[key].includes(name));
    return encoding ? `${name}=${randomBytes(32).toString(encoding)}` : line;
  });

if (known.size === 0) {
  writeFileSync(target, lines.join("\n"), { mode: 0o600 });
  console.log("Created .env with random secrets.");
} else if (added.length > 0) {
  const missing = lines.filter((line) => line && !line.startsWith("#"));
  writeFileSync(target, `${readFileSync(target, "utf8").trimEnd()}\n${missing.join("\n")}\n`);
  console.log(`Added to .env: ${added.join(", ")}`);
} else {
  console.log(".env is complete.");
}
