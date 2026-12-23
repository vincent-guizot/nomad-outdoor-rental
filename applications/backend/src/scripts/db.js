/** Database commands delegate to Sequelize CLI; JSON generation stays local. */
const { spawnSync } = require("node:child_process");
const { Client } = require("pg");
const { loadEnv } = require("../common/config/env");
const { createDb } = require("../common/db/postgres");
const { adoptLegacyMigrations } = require("../migrations/lib/migrator");
const { assertDestructiveAllowed } = require("../config/database-guards");
const { generateSeedFiles } = require("../seeders/lib/seeder");

function runCli(command, env, args = []) {
  const targetUrl = env.DIRECT_DATABASE_URL || env.DATABASE_URL;
  const result = spawnSync(process.execPath, [require.resolve("sequelize-cli/lib/sequelize"), command, ...args], {
    cwd: require("node:path").resolve(__dirname, "../.."),
    env: { ...process.env, DATABASE_URL: targetUrl, DIRECT_DATABASE_URL: targetUrl, NODE_ENV: env.NODE_ENV },
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Sequelize CLI ${command} failed (${result.status ?? result.signal})`);
}

async function createDatabase(env, args) {
  if (env.DB_PROVIDER === "neon") {
    console.log("Skipping db:create because Neon managed database is active");
    return;
  }
  const connection = new URL(env.DIRECT_DATABASE_URL || env.DATABASE_URL);
  const name = decodeURIComponent(connection.pathname.slice(1));
  if (!name || name.includes("\0") || Buffer.byteLength(name, "utf8") > 63) {
    throw new Error("DATABASE_URL must contain a database name of 1–63 bytes without null characters");
  }
  connection.pathname = "/postgres";
  connection.searchParams.delete("database");
  const client = new Client({
    connectionString: connection.toString(),
    connectionTimeoutMillis: 3000,
    ...(env.DB_SSL ? { ssl: { require: true, rejectUnauthorized: false } } : {}),
  });
  let exists;
  try {
    await client.connect();
    exists = (await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name])).rowCount > 0;
  } finally {
    await client.end();
  }
  if (exists) console.log(`Database ${name} already exists`);
  else runCli("db:create", env, args);
}

async function main() {
  const [command = "status", ...args] = process.argv.slice(2);
  if (command === "generate") {
    const { anchor, counts } = generateSeedFiles({
      anchor: process.env.SEED_ANCHOR ? new Date(`${process.env.SEED_ANCHOR}T12:00:00Z`) : new Date(),
      users: process.env.SEED_USERS ? Number(process.env.SEED_USERS) : undefined,
    });
    console.log(`Wrote src/seeders/data/*.json (anchor ${anchor}): ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ")}`);
    return;
  }
  if (!["create", "migrate", "rollback", "status", "seed", "seed-undo", "setup", "reset"].includes(command)) {
    throw new Error(`Unknown command "${command}"`);
  }
  const env = loadEnv();
  if (["seed", "seed-undo", "setup", "reset", "rollback"].includes(command)) assertDestructiveAllowed(command);
  if (command === "create") return createDatabase(env, args);
  if (command === "setup") await createDatabase(env, []);
  const steps = args[0] === "all" ? Infinity : Number(args[0] ?? 1);
  if (command === "rollback" && steps !== Infinity && (!Number.isInteger(steps) || steps < 1)) {
    throw new Error("Rollback steps must be a positive integer or all");
  }
  const db = createDb(env.DIRECT_DATABASE_URL || env.DATABASE_URL, { max: 1, ssl: env.DB_SSL });
  try {
    await adoptLegacyMigrations(db);
  } finally {
    await db.close();
  }
  if (command === "migrate") runCli("db:migrate", env, args);
  else if (command === "status") runCli("db:migrate:status", env);
  else if (command === "seed") runCli("db:seed:all", env);
  else if (command === "seed-undo") runCli("db:seed:undo:all", env);
  else if (command === "rollback") {
    if (steps === Infinity) runCli("db:migrate:undo:all", env);
    else for (let i = 0; i < steps; i += 1) runCli("db:migrate:undo", env);
  } else {
    if (command === "reset") runCli("db:migrate:undo:all", env);
    runCli("db:migrate", env);
    runCli("db:seed:all", env);
  }
}

main().catch((err) => {
  console.error(`✖ ${err.message}`);
  if (err.code === "ECONNREFUSED") console.error("PostgreSQL is not reachable. Start PostgreSQL 17 on localhost:1000 or run: docker compose up -d db");
  process.exitCode = 1;
});
