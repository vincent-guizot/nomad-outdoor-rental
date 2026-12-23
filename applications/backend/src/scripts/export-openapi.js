const fs = require("node:fs");
const path = require("node:path");
const { loadEnv } = require("../common/config/env");
const { openApiDocument } = require("../common/contract/openapi");

const env = loadEnv({ ...process.env, NODE_ENV: "development" });
const spec = openApiDocument(env);
const serialized = `${JSON.stringify(spec, null, 2)}\n`;

const targets = [
  path.resolve(__dirname, "../../docs/openapi.json"),
  path.resolve(__dirname, "../../../../docs/api/openapi.json"),
];

for (const target of targets) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, serialized);
  console.log(`Exported OpenAPI spec (${Object.keys(spec.paths).length} paths) -> ${target}`);
}
