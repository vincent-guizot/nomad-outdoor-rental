// Memastikan setiap file di public/icons dipakai di kode frontend atau data backend.
// Jalankan: npm run check:icons
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const icons = readdirSync(join(root, "public/icons")).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4));

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|css)$/.test(f) && !p.endsWith("lib/icons.ts")) out.push(readFileSync(p, "utf8"));
  }
  return out;
}
const haystack = walk(join(root, "src")).join("\n") + readFileSync(join(root, "../nomad-backend/db/seeds/catalog.json"), "utf8");
const unused = icons.filter((name) => !haystack.includes(`"${name}"`) && !haystack.includes(`/${name}.png`));

if (unused.length) {
  console.error(`✗ ${unused.length} ikon belum dipakai: ${unused.join(", ")}`);
  process.exit(1);
}
console.log(`✓ Semua ${icons.length} ikon di public/icons terpakai.`);
