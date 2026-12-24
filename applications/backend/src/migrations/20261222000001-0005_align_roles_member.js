"use strict";

const { assertDestructiveAllowed } = require("../config/database-guards");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(
        `
          ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
          UPDATE users SET role = 'MEMBER' WHERE role IN ('STAFF', 'USER');
          ALTER TABLE users ALTER COLUMN role SET DEFAULT 'MEMBER';
          ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'MEMBER'));
        `,
        { transaction },
      );
    });
  },

  async down(queryInterface) {
    assertDestructiveAllowed("rollback", queryInterface.sequelize);
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(
        `
          ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
          UPDATE users SET role = 'USER' WHERE role = 'MEMBER';
          ALTER TABLE users ALTER COLUMN role SET DEFAULT 'USER';
          ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('ADMIN', 'STAFF', 'USER'));
        `,
        { transaction },
      );
    });
  },
};
