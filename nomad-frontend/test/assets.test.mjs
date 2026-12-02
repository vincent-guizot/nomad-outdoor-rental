import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import config from "../next.config.mjs";
import { sourceFiles } from "../scripts/source-files.mjs";

test("all seeded local images, icons and profile avatars resolve to existing public assets", async () => {
  const rewrites = new Map((await config.rewrites()).map(({ source, destination }) => [source, destination]));
  const sources = [
    ...readdirSync(new URL("../../nomad-backend/src/seeders/data/", import.meta.url))
      .filter((file) => file.endsWith(".json"))
      .map((file) => new URL(`../../nomad-backend/src/seeders/data/${file}`, import.meta.url)),
    new URL("../public/images/avatars/profiles.json", import.meta.url),
  ];
  const missing = new Set();
  function visit(value) {
    if (typeof value === "string" && (value.startsWith("/images/") || value.startsWith("/icons/"))) {
      const target = rewrites.get(value) ?? value;
      if (!existsSync(new URL(`../public${target}`, import.meta.url))) missing.add(value);
    } else if (value && typeof value === "object") {
      for (const [key, entry] of Object.entries(value)) {
        if ((key === "icon" || key === "fallbackIcon") && typeof entry === "string") visit(`/icons/${entry}.png`);
        else visit(entry);
      }
    }
  }
  for (const source of sources) visit(JSON.parse(readFileSync(source, "utf8")));
  for (const source of sourceFiles()) {
    for (const [, path] of readFileSync(source, "utf8").matchAll(/["'`]((?:\/(?:images|icons)\/)[^"'`$]+\.(?:jpg|jpeg|png|webp|svg))["'`]/g)) visit(path);
  }
  for (const [source, destination] of rewrites) { assert.notEqual(source, destination); visit(destination); }
  assert.deepEqual([...missing], []);
});

test("catalog and icon URLs resolve directly to restored assets", async () => {
  const rewrites = new Map((await config.rewrites()).map(({ source, destination }) => [source, destination]));
  for (const url of [
    "/images/products/msr-hubba-hubba-nx-2p.jpg",
    "/images/products/msr-hubba-hubba-nx-2p-2.jpg",
    "/images/categories/tents.jpg",
    "/images/collections/weekend-getaway.jpg",
    "/images/journal/solo-trek-alps.jpg",
    "/images/hero/home-tent.jpg",
    "/icons/navigation.png",
  ]) {
    assert.ok(existsSync(new URL(`../public${url}`, import.meta.url)));
    assert.equal(rewrites.has(url), false);
  }
});
