"use strict";

const { assertDestructiveAllowed } = require("../config/database-guards");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "refresh_tokens",
        {
          token_hash: { type: Sequelize.TEXT, primaryKey: true },
          user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: { model: "users", key: "id" },
            onDelete: "CASCADE",
          },
          expires_at: { type: Sequelize.DATE, allowNull: false },
        },
        { transaction },
      );
      await queryInterface.addIndex("refresh_tokens", ["expires_at"], {
        name: "refresh_tokens_expiry",
        transaction,
      });
    });
  },

  async down(queryInterface) {
    assertDestructiveAllowed("rollback", queryInterface.sequelize);
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable("refresh_tokens", { transaction });
    });
  },
};
