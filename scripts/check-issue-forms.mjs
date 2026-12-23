#!/usr/bin/env node
/**
 * Validates .github/ISSUE_TEMPLATE/*.yml as GitHub issue forms.
 * GitHub silently ignores malformed forms, so this fails closed.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const DIR = ".github/ISSUE_TEMPLATE";
const files = readdirSync(DIR)
  .filter((f) => f.endsWith(".yml"))
  .sort();

if (files.length === 0) {
  console.error("no issue templates found in " + DIR);
  process.exit(1);
}

let failures = 0;

for (const file of files) {
  try {
    const doc = parse(readFileSync(join(DIR, file), "utf8"));
    if (file === "config.yml") {
      if (!doc || typeof doc !== "object") throw new Error("empty config");
      console.log(`  ✓ ${file}`);
      continue;
    }
    if (!doc || typeof doc !== "object") throw new Error("empty form");
    if (typeof doc.name !== "string" || doc.name.trim() === "") {
      throw new Error("missing name");
    }
    if (typeof doc.description !== "string" || doc.description.trim() === "") {
      throw new Error("missing description");
    }
    if (!Array.isArray(doc.body) || doc.body.length === 0) {
      throw new Error("missing body");
    }
    const ids = doc.body.map((el) => el?.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) throw new Error("duplicate ids");
    for (const el of doc.body) {
      if (!el || typeof el.type !== "string") {
        throw new Error("body element missing type");
      }
      if (el.type !== "markdown" && (!el.attributes || typeof el.attributes.label !== "string")) {
        throw new Error(`element "${el.id ?? "?"}" missing attributes.label`);
      }
    }
    console.log(`  ✓ ${file} (${doc.body.length} fields)`);
  } catch (err) {
    console.error(`  ✗ ${file}: ${err.message}`);
    failures += 1;
  }
}

if (failures > 0) {
  console.error(`issue-forms: ${failures} failure(s)`);
  process.exit(1);
}
console.log("issue-forms OK");
