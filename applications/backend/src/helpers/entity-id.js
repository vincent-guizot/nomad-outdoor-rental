const { createHash } = require("node:crypto");

// Matches nomad_entity_uuid in migration 0003 for old URLs, seed IDs and JWTs.
function entityId(table, value) {
  if (value == null || !/^\d+$/.test(String(value))) return value;
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) return null;
  const prefix = createHash("md5").update(table).digest("hex").slice(0, 8);
  return `${prefix}-0000-8000-8000-${id.toString(16).padStart(12, "0")}`;
}

module.exports = { entityId };
