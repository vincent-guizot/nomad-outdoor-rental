const { seed, clearSeedData } = require("./lib/seeder");
const { wrapDb } = require("../common/db/postgres");
const { assertDestructiveAllowed } = require("../config/database-guards");

module.exports = {
  async up(queryInterface) {
    assertDestructiveAllowed("seed", queryInterface.sequelize);
    await seed(wrapDb(queryInterface.sequelize), {
      log: (line) => console.log(line),
      shift: process.env.SEED_SHIFT !== "false",
    });
  },
  async down(queryInterface) {
    assertDestructiveAllowed("undo seed", queryInterface.sequelize);
    await clearSeedData(wrapDb(queryInterface.sequelize));
  },
};
