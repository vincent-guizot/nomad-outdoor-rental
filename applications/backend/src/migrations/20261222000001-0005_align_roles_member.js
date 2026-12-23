const { defineMigration } = require("./lib/migration-runner");

module.exports = defineMigration({
  async up(queryInterface, _Sequelize, transaction) {
    const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
    await q(`
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
      UPDATE users SET role = 'MEMBER' WHERE role IN ('STAFF', 'USER');
      ALTER TABLE users ALTER COLUMN role SET DEFAULT 'MEMBER';
      ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'MEMBER'));
    `);
  },

  async down(queryInterface, _Sequelize, transaction) {
    const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
    await q(`
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
      UPDATE users SET role = 'USER' WHERE role = 'MEMBER';
      ALTER TABLE users ALTER COLUMN role SET DEFAULT 'USER';
      ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'STAFF', 'USER'));
    `);
  },
});
