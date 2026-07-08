// Tiny in-memory "database" backed by a seed file, so the demo service runs
// anywhere with no DB creds. It deliberately mimics one table:
//   master_admission_users (the admissions table the DDL watcher monitors).
// The query layer (queries.js) addresses it by explicit column names so a
// schema change (rename/drop/type-change) has a visible, greppable impact.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const TABLE = "master_admission_users";

const seedPath = join(__dirname, "..", "seed", "admissions.json");
let rows = JSON.parse(readFileSync(seedPath, "utf8"));

/** Return all rows (defensive copy). */
export function all() {
  return rows.map((r) => ({ ...r }));
}

/** Append a row (POST /applications). */
export function insert(row) {
  rows.push(row);
  return { ...row };
}
