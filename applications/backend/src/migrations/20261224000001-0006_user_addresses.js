"use strict";

const { assertDestructiveAllowed } = require("../config/database-guards");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        "user_addresses",
        {
          id: {
            type: Sequelize.UUID,
            primaryKey: true,
            allowNull: false,
            defaultValue: Sequelize.literal("gen_random_uuid()"),
          },
          user_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: { model: "users", key: "id" },
            onDelete: "CASCADE",
          },
          label: {
            type: Sequelize.TEXT,
            allowNull: true,
          },
          name: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          phone: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          address: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          city: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          postal_code: {
            type: Sequelize.TEXT,
            allowNull: false,
          },
          country: {
            type: Sequelize.TEXT,
            allowNull: false,
            defaultValue: "Indonesia",
          },
          is_default: {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false,
          },
          created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal("now()"),
          },
          updated_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.literal("now()"),
          },
        },
        { transaction },
      );

      await queryInterface.sequelize.query(
        'CREATE INDEX IF NOT EXISTS "idx_user_addresses_user_id" ON "user_addresses" ("user_id")',
        { transaction },
      );
    });
  },

  async down(queryInterface) {
    assertDestructiveAllowed("rollback", queryInterface.sequelize);
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable("user_addresses", { transaction });
    });
  },
};
