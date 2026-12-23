// Pemeriksa aturan frontend (docs/architecture/DEVELOPMENT_RULES.md). Jalankan: npm run check:rules
//  1. Warna mentah (#hex, rgb(), palet bawaan Tailwind) hanya boleh di src/styles/.
//  2. Axios hanya diimpor di src/services/axios.ts.
//  3. apiClient hanya dipakai di src/services/.
import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";

import { root, sourceFiles } from "./source-files.mjs";

const files = [...sourceFiles()];

const PALETTE = /\b(?:bg|text|border|ring|from|via|to|fill|stroke|accent|outline|divide|placeholder|decoration)-(?:red|green|blue|amber|orange|yellow|gray|slate|zinc|neutral|stone|emerald|lime|teal|sky|indigo|violet|purple|pink|rose)-\d{2,3}\b/;
const problems = [];
for (const file of files) {
  const rel = relative(root, file).split(sep).join("/");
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
  if (/from\s+["']axios["']/.test(text) && rel !== "src/services/axios.ts") problems.push(`${rel} imports axios (only services/axios.ts may)`);
  if (/\bapiClient\b/.test(text.replace(/^\s*(\/\/|\*).*$/gm, "")) && !rel.startsWith("src/services/")) {
    problems.push(`${rel} uses apiClient (only services/ may)`);
  }
}
if (problems.length) {
  console.error(`✗ ${problems.length} rule violation(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ ${files.length} files checked: tokens only, axios only in services/axios, apiClient only in services/`);
