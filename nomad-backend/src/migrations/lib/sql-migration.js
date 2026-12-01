const fs = require("node:fs");
const path = require("node:path");
const { assertDestructiveAllowed } = require("../../config/database-guards");

// The original SQL remains the source of truth for schema changes.
function sqlMigration(legacyVersion) {
  async function run(queryInterface, direction) {
    if (direction === "down") assertDestructiveAllowed("rollback", queryInterface.sequelize);
    const sequelize = queryInterface.sequelize;
    await sequelize.transaction(async (transaction) => {
      const options = { transaction };
      const [[{ present }]] = await sequelize.query("SELECT to_regclass('schema_migrations') IS NOT NULL AS present", options);
      if (direction === "up" && present) {
        const [rows] = await sequelize.query("SELECT version FROM schema_migrations WHERE version = $1", { ...options, bind: [legacyVersion] });
        if (rows.length) return;
      }
      const file = path.resolve(__dirname, "../sql", `${legacyVersion}.${direction}.sql`);
      await sequelize.query(fs.readFileSync(file, "utf8"), options);
      if (direction === "down" && present) {
        await sequelize.query("DELETE FROM schema_migrations WHERE version = $1", { ...options, bind: [legacyVersion] });
      }
    });
  }

  return {
    legacyVersion,
    up: (queryInterface) => run(queryInterface, "up"),
    down: (queryInterface) => run(queryInterface, "down"),
  };
}

module.exports = { sqlMigration };
