/**
 * CLI database:
 *   node src/scripts/db.js migrate         jalankan migrasi yang belum jalan
 *   node src/scripts/db.js rollback [n|all] mundurkan n migrasi terakhir (default 1)
 *   node src/scripts/db.js status          daftar migrasi & statusnya
 *   node src/scripts/db.js seed            kosongkan data lalu isi dari db/seeds/*.json
 *   node src/scripts/db.js generate        buat ulang file JSON data dummy (tanpa menyentuh database)
 *   node src/scripts/db.js reset           rollback semua → migrate → seed
 *
 * Opsi generate (env): SEED_ANCHOR=YYYY-MM-DD (tanggal acuan data), SEED_USERS=60
 * Opsi seed (env):     SEED_SHIFT=false → pakai tanggal persis seperti di JSON (tanpa digeser ke hari ini)
 */
const { loadEnv } = require("../common/config/env");
const { createDb } = require("../common/db/postgres");
const { migrateDown, migrateUp, status } = require("../common/db/migrator");
const { generateSeedFiles, seed } = require("../seed/seeder");

async function main() {
  const [command = "status", arg] = process.argv.slice(2);
  if (command === "generate") {
    const { anchor, counts } = generateSeedFiles({
      anchor: process.env.SEED_ANCHOR ? new Date(`${process.env.SEED_ANCHOR}T12:00:00Z`) : new Date(),
      users: process.env.SEED_USERS ? Number(process.env.SEED_USERS) : undefined,
    });
    console.log(`Wrote db/seeds/*.json (anchor ${anchor}): ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ")}`);
    return;
  }
  const env = loadEnv();
  if (env.NODE_ENV === "production" && ["seed", "reset", "rollback"].includes(command) && process.env.ALLOW_DESTRUCTIVE !== "yes") {
    throw new Error(`Refusing to ${command} in production (set ALLOW_DESTRUCTIVE=yes to override)`);
  }
  const db = createDb(env.DATABASE_URL, { max: 2 });
  const { hostname, port, pathname } = new URL(env.DATABASE_URL);
  console.log(`Database ${hostname}:${port}${pathname}`);
  const log = (line) => console.log(line);
  const seedOptions = { log, shift: process.env.SEED_SHIFT !== "false" };
  try {
    if (command === "migrate") {
      const ran = await migrateUp(db, { log });
      console.log(ran.length ? `Migrated ${ran.length} version(s)` : "Already up to date");
    } else if (command === "rollback") {
      const steps = arg === "all" ? Infinity : Number(arg || 1);
      const done = await migrateDown(db, { steps, log });
      console.log(done.length ? `Rolled back ${done.length} version(s)` : "Nothing to roll back");
    } else if (command === "status") {
      for (const m of await status(db)) console.log(`  [${m.applied ? "x" : " "}] ${m.version}`);
    } else if (command === "seed") {
      await seed(db, seedOptions);
    } else if (command === "reset") {
      await migrateDown(db, { steps: Infinity, log });
      await migrateUp(db, { log });
      await seed(db, seedOptions);
    } else {
      throw new Error(`Unknown command "${command}"`);
    }
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  // Pesan saja — tanpa connection string (bisa berisi password).
  console.error(`✖ ${err.message}`);
  if (err.code === "ECONNREFUSED") console.error("  PostgreSQL is not reachable. Start it with: docker compose up -d db");
  process.exit(1);
});
