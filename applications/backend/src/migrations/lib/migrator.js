const fs = require("node:fs");
const path = require("node:path");
const Umzug = require("umzug");
const { Sequelize } = require("sequelize");
const { assertDestructiveAllowed } = require("../../config/database-guards");

const MIGRATIONS_DIR = path.resolve(__dirname, "..");
const LEGACY_VERSIONS = {
  "20261201011937-0001_initial_schema.js": "0001_initial_schema",
  "20261201011939-0002_refresh_tokens.js": "0002_refresh_tokens",
  "20261201011941-0003_entity_uuids.js": "0003_entity_uuids",
  "20261201011942-0004_timestamps.js": "0004_timestamps",
};

function listMigrations() {
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".js"))
    .sort()
    .map((file) => ({
      file,
      version: LEGACY_VERSIONS[file] ?? file,
    }));
}

// Adopt legacy schema_migrations once before SequelizeMeta exists; never re-add rolled-back rows.
async function adoptLegacyMigrations(db) {
  const { legacyPresent, metaPresent } = await db.one(
    "SELECT to_regclass('schema_migrations') IS NOT NULL AS \"legacyPresent\", to_regclass('\"SequelizeMeta\"') IS NOT NULL AS \"metaPresent\"",
  );
  if (!legacyPresent || metaPresent) return;
  const known = new Map(listMigrations().map((m) => [m.version, m.file]));
  await db.tx(async (t) => {
    const rows = await t.many("SELECT version FROM schema_migrations ORDER BY version");
    for (const { version } of rows) {
      if (!known.has(version)) throw new Error(`Unknown legacy migration: ${version}`);
    }
    await t.query('CREATE TABLE IF NOT EXISTS "SequelizeMeta" (name varchar(255) PRIMARY KEY)');
    for (const { version } of rows) {
      await t.query('INSERT INTO "SequelizeMeta" (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [known.get(version)]);
    }
  });
}

// Tests and programmatic callers use the same engine, files, and storage as the CLI.
async function migrator(db, log) {
  await adoptLegacyMigrations(db);
  return new Umzug({
    storage: "sequelize",
    storageOptions: { sequelize: db.sequelize, tableName: "SequelizeMeta" },
    logging: log,
    migrations: {
      params: [db.sequelize.getQueryInterface(), Sequelize],
      path: MIGRATIONS_DIR,
      pattern: /\.js$/,
    },
  });
}

async function migrateUp(db, { log = () => {} } = {}) {
  return (await (await migrator(db, log)).up()).map((m) => m.file);
}

async function migrateDown(db, { steps = 1, log = () => {} } = {}) {
  assertDestructiveAllowed("rollback");
  if (steps !== Infinity && (!Number.isInteger(steps) || steps < 1)) throw new Error("Rollback steps must be a positive integer or all");
  const runner = await migrator(db, log);
  const done = (await runner.executed()).reverse().slice(0, steps);
  if (!done.length) return [];
  return (await runner.down({ migrations: done.map((m) => m.file) })).map((m) => m.file);
}

async function status(db) {
  const applied = new Set((await (await migrator(db, () => {})).executed()).map((m) => m.file));
  return listMigrations().map((m) => ({ ...m, applied: applied.has(m.file) }));
}

module.exports = { migrateUp, migrateDown, status, listMigrations, adoptLegacyMigrations };
