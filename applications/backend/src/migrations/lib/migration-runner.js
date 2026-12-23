const { assertDestructiveAllowed } = require("../../config/database-guards");

function defineMigration({ legacyVersion = null, up, down }) {
  async function execute(queryInterface, Sequelize, direction, fn) {
    if (direction === "down") {
      assertDestructiveAllowed("rollback", queryInterface.sequelize);
    }
    const sequelize = queryInterface.sequelize;
    await sequelize.transaction(async (transaction) => {
      const options = { transaction };
      const [[{ present }]] = await sequelize.query(
        "SELECT to_regclass('schema_migrations') IS NOT NULL AS present",
        options,
      );
      if (direction === "up" && legacyVersion && present) {
        const [rows] = await sequelize.query(
          "SELECT version FROM schema_migrations WHERE version = $1",
          { ...options, bind: [legacyVersion] },
        );
        if (rows.length) return;
      }
      await fn(queryInterface, Sequelize, transaction);
      if (direction === "down" && legacyVersion && present) {
        await sequelize.query(
          "DELETE FROM schema_migrations WHERE version = $1",
          { ...options, bind: [legacyVersion] },
        );
      }
    });
  }

  return {
    ...(legacyVersion ? { legacyVersion } : {}),
    up: (queryInterface, Sequelize) => execute(queryInterface, Sequelize, "up", up),
    down: (queryInterface, Sequelize) => execute(queryInterface, Sequelize, "down", down),
  };
}

module.exports = { defineMigration };
