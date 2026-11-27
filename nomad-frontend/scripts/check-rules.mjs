// Pemeriksa aturan frontend (docs/DEVELOPMENT_RULES.md). Jalankan: npm run check:rules
//  1. Warna mentah (#hex, rgb(), palet bawaan Tailwind) hanya boleh di src/styles/.
//  2. Axios hanya diimpor di src/lib/api-client.ts.
//  3. apiClient hanya dipakai di src/features/*/api.ts (dan lib/).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const src = join(root, "src");
const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(f)) files.push(p);
  }
})(src);

const PALETTE = /\b(?:bg|text|border|ring|from|via|to|fill|stroke|accent|outline|divide|placeholder|decoration)-(?:red|green|blue|amber|orange|yellow|gray|slate|zinc|neutral|stone|emerald|lime|teal|sky|indigo|violet|purple|pink|rose)-\d{2,3}\b/;
const problems = [];
for (const file of files) {
  const rel = relative(root, file);
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    const at = `${rel}:${i + 1}`;
    if (!rel.startsWith("src/styles/")) {
      if (/#[0-9a-fA-F]{3,8}\b/.test(line) && !/^\s*(\/\/|\*)/.test(line)) problems.push(`${at} raw hex colour`);
      if (/\brgba?\(\s*\d/.test(line)) problems.push(`${at} raw rgb() colour`);
      if (PALETTE.test(line)) problems.push(`${at} Tailwind palette colour (use a token)`);
    }
  });
  if (/from\s+["']axios["']/.test(text) && rel !== "src/lib/api-client.ts") problems.push(`${rel} imports axios (only lib/api-client.ts may)`);
  if (/\bapiClient\b/.test(text.replace(/^\s*(\/\/|\*).*$/gm, "")) && !/^src\/(features\/[^/]+\/api\.ts|lib\/)/.test(rel)) {
    problems.push(`${rel} uses apiClient (only features/*/api.ts may)`);
  }
}
if (problems.length) {
  console.error(`✗ ${problems.length} rule violation(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ ${files.length} files checked: tokens only, axios only in lib/api-client, apiClient only in features/*/api.ts`);
