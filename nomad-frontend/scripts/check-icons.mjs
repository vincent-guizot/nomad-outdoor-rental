// Memastikan setiap file di public/icons dipakai di kode frontend atau data backend.
// Jalankan: npm run check:icons
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { root, sourceFiles } from "./source-files.mjs";
const icons = readdirSync(join(root, "public/icons")).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4));

const source = [...sourceFiles()]
  .filter((file) => file !== join(root, "src", "lib", "icons.ts"))
  .map((file) => readFileSync(file, "utf8"));
const haystack = source.join("\n") + readFileSync(join(root, "../nomad-backend/src/seeders/data/catalog.json"), "utf8");
const unused = icons.filter((name) => !haystack.includes(`"${name}"`) && !haystack.includes(`/${name}.png`));

if (unused.length) {
  console.error(`✗ ${unused.length} ikon belum dipakai: ${unused.join(", ")}`);
  process.exit(1);
}
console.log(`✓ Semua ${icons.length} ikon di public/icons terpakai.`);
