// Schema-contract test — the gate the remediation PR must pass.
//
// It reads schema-deps.json (the service's declared contract) and checks the query layer
// actually returns exactly those columns for each endpoint. So if a column is renamed or
// dropped upstream and ONLY the code or ONLY the manifest is updated, the key sets diverge
// and this test fails — until code + manifest agree again. That red→green is what makes
// the auto-remediation PR trustworthy.
//
// Run: npm test   (node --test)
import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as queries from "../src/queries.js";
import { all } from "../src/db.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const deps = JSON.parse(readFileSync(join(__dirname, "..", "schema-deps.json"), "utf8"));

const sample = all()[0];

// How to invoke each handler, and how to get one representative result object from it.
function invoke(fnName, declaredColumns) {
  const fn = queries[fnName];
  assert.ok(typeof fn === "function", `queries.js must export ${fnName}`);
  switch (fnName) {
    case "getApplicationByPrn":
    case "getFeeStatus":
      return fn(sample.prn);
    case "listApplicationsByYear": {
      const arr = fn(sample.academic_year);
      assert.ok(Array.isArray(arr) && arr.length > 0, `${fnName} should return a non-empty list`);
      return arr[0];
    }
    case "createApplication": {
      // build a body from the declared columns using the sample row's values
      const body = {};
      for (const c of declaredColumns) body[c] = sample[c];
      body.prn = "PRN_TEST_0001";
      return fn(body);
    }
    default:
      throw new Error(`no invoker wired for handler ${fnName}`);
  }
}

for (const dep of deps.dependencies) {
  const fnName = String(dep.handler).split(":")[1];
  test(`${dep.endpoint} (${dep.operation}) returns exactly its declared columns`, () => {
    const result = invoke(fnName, dep.columns);
    assert.ok(result && typeof result === "object", `${fnName} returned no object`);
    const returnedKeys = Object.keys(result).sort();
    const declared = [...dep.columns].sort();
    assert.deepStrictEqual(
      returnedKeys, declared,
      `${dep.endpoint}: code returns [${returnedKeys}] but schema-deps declares [${declared}] — ` +
      `code and manifest disagree on columns`,
    );
  });
}
