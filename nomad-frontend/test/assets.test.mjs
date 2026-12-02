import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import config from "../next.config.mjs";
import { sourceFiles } from "../scripts/source-files.mjs";

test("all seeded local images and profile avatars resolve to existing public assets", async () => {
  const rewrites = new Map((await config.rewrites()).map(({ source, destination }) => [source, destination]));
  const sources = [
    new URL("../../nomad-backend/src/seeders/data/catalog.json", import.meta.url),
    new URL("../public/images/avatars/profiles.json", import.meta.url),
  ];
  const missing = new Set();
  function visit(value) {
    if (typeof value === "string" && value.startsWith("/images/")) {
      const target = rewrites.get(value) ?? value;
      if (!existsSync(new URL(`../public${target}`, import.meta.url))) missing.add(value);
    } else if (value && typeof value === "object") Object.values(value).forEach(visit);
  }
  for (const source of sources) visit(JSON.parse(readFileSync(source, "utf8")));
  for (const source of sourceFiles()) {
    for (const [, path] of readFileSync(source, "utf8").matchAll(/["'`]((?:\/images\/)[^"'`$]+\.(?:jpg|jpeg|png|webp|svg))["'`]/g)) visit(path);
  }
  for (const [source, destination] of rewrites) { assert.notEqual(source, destination); visit(destination); }
  assert.deepEqual([...missing], []);
});
