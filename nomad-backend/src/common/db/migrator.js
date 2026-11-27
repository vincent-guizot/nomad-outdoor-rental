const fs = require("node:fs");
const path = require("node:path");

const MIGRATIONS_DIR = path.join(__dirname, "..", "..", "..", "db", "migrations");

/**
 * Migrasi SQL sederhana: db/migrations/NNNN_nama.up.sql + .down.sql.
 * Versi yang sudah jalan dicatat di tabel schema_migrations; setiap migrasi
 * berjalan di dalam satu transaksi (gagal → rollback, tidak setengah jadi).
 */
function listMigrations(dir = MIGRATIONS_DIR) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".up.sql"))
    .sort()
    .map((f) => {
      const version = f.replace(/\.up\.sql$/, "");
      const down = path.join(dir, `${version}.down.sql`);
      if (!fs.existsSync(down)) throw new Error(`Migration ${version} has no .down.sql`);
      return { version, up: path.join(dir, f), down };
    });
}

async function ensureTable(db) {
  await db.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
}

async function applied(db) {
  await ensureTable(db);
  return (await db.many("SELECT version FROM schema_migrations ORDER BY version")).map((r) => r.version);
}

/** Jalankan semua migrasi yang belum jalan. Mengembalikan versi yang baru diterapkan. */
async function migrateUp(db, { log = () => {} } = {}) {
  const done = new Set(await applied(db));
  const ran = [];
  for (const m of listMigrations()) {
    if (done.has(m.version)) continue;
    await db.tx(async (t) => {
      await t.query(fs.readFileSync(m.up, "utf8"));
      await t.query("INSERT INTO schema_migrations (version) VALUES ($1)", [m.version]);
    });
    log(`  ↑ ${m.version}`);
    ran.push(m.version);
  }
  return ran;
}

/** Mundurkan `steps` migrasi terakhir (Infinity = semua). */
async function migrateDown(db, { steps = 1, log = () => {} } = {}) {
  const byVersion = new Map(listMigrations().map((m) => [m.version, m]));
  const done = (await applied(db)).reverse().slice(0, steps);
  for (const version of done) {
    const m = byVersion.get(version);
    if (!m) throw new Error(`Migration file for ${version} not found`);
    await db.tx(async (t) => {
      await t.query(fs.readFileSync(m.down, "utf8"));
      await t.query("DELETE FROM schema_migrations WHERE version = $1", [version]);
    });
    log(`  ↓ ${version}`);
  }
  return done;
}

async function status(db) {
  const done = new Set(await applied(db));
  return listMigrations().map((m) => ({ version: m.version, applied: done.has(m.version) }));
}

module.exports = { migrateUp, migrateDown, status, listMigrations };
