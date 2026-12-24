const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { loadEnv } = require("../src/common/config/env");
const { createDb } = require("../src/common/db/postgres");
const {
  migrateDown,
  listMigrations,
} = require("../src/migrations/lib/migrator");

const env = loadEnv({ ...process.env, NODE_ENV: "test" });
if (!new URL(env.DATABASE_URL).pathname.endsWith("_test"))
  throw new Error("CLI tests require a *_test database");
const db = createDb(env.DATABASE_URL, { max: 2 });
after(() => db.close());

function cli(args, overrides = {}) {
  return spawnSync(process.execPath, args, {
    cwd: path.resolve(__dirname, ".."),
    env: {
      ...process.env,
      DATABASE_URL: env.DATABASE_URL,
      NODE_ENV: "test",
      ...overrides,
    },
    encoding: "utf8",
    timeout: 60000,
  });
}

function command(...args) {
  const result = cli(["src/scripts/db.js", ...args]);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout;
}

test("Sequelize CLI setup, repeat seed, legacy adoption, rollback, and seed undo", async () => {
  await migrateDown(db, { steps: Infinity });
  command("setup");
  assert.equal(
    (await db.one('SELECT count(*) AS count FROM "SequelizeMeta"')).count,
    6,
  );
  const snapshot = await db.one(
    "SELECT count(*) AS count, min(id::text) AS first_id FROM users",
  );
  assert.ok(snapshot.count > 0);
  command("create");
  command("seed");
  assert.deepEqual(
    await db.one(
      "SELECT count(*) AS count, min(id::text) AS first_id FROM users",
    ),
    snapshot,
  );

  // Reproduce the old runner's ledger on a populated database.
  await db.query('DROP TABLE "SequelizeMeta"');
  await db.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  await db.query("TRUNCATE schema_migrations");
  for (const { version } of listMigrations().filter(
    (m) => m.version !== m.file,
  )) {
    await db.query("INSERT INTO schema_migrations (version) VALUES ($1)", [
      version,
    ]);
  }
  command("migrate");
  assert.deepEqual(
    await db.one(
      "SELECT count(*) AS count, min(id::text) AS first_id FROM users",
    ),
    snapshot,
  );
  assert.equal(
    (await db.one('SELECT count(*) AS count FROM "SequelizeMeta"')).count,
    6,
  );
  command("status");
  command("rollback", "4");
  assert.equal(
    (
      await db.one(
        "SELECT data_type FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'id'",
      )
    ).data_type,
    "integer",
  );
  command("migrate");
  assert.deepEqual(
    await db.one(
      "SELECT count(*) AS count, min(id::text) AS first_id FROM users",
    ),
    snapshot,
  );
  command("reset");
  assert.deepEqual(
    await db.one(
      "SELECT count(*) AS count, min(id::text) AS first_id FROM users",
    ),
    snapshot,
  );
  command("seed-undo");
  assert.equal((await db.one("SELECT count(*) AS count FROM users")).count, 0);
  await db.query("DROP TABLE IF EXISTS schema_migrations");
});

test("CLI refuses invalid rollback counts and destructive production commands", () => {
  assert.notEqual(cli(["src/scripts/db.js", "rollback", "0"]).status, 0);
  const production = {
    NODE_ENV: "production",
    ALLOW_DESTRUCTIVE: "",
    JWT_SECRET: "test-production-secret-with-at-least-32-characters",
  };
  for (const action of ["seed", "seed-undo", "reset", "setup", "rollback"]) {
    const result = cli(["src/scripts/db.js", action], production);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Refusing to/);
  }
  for (const action of ["db:seed:all", "db:migrate:undo"]) {
    const result = cli(
      [require.resolve("sequelize-cli/lib/sequelize"), action],
      production,
    );
    // No migrations are undone, and no seed data is written.
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Refusing to/);
    const selected = cli(
      [
        require.resolve("sequelize-cli/lib/sequelize"),
        action,
        "--env",
        "production",
      ],
      {
        NODE_ENV: "development",
        ALLOW_DESTRUCTIVE: "",
      },
    );
    assert.equal(selected.status, 1);
    assert.match(selected.stderr, /Refusing to/);
  }
});
