const { defineMigration } = require("./lib/migration-runner");

module.exports = defineMigration({
  legacyVersion: "0002_refresh_tokens",
  async up(queryInterface, Sequelize, transaction) {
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
  },

  async down(queryInterface, _Sequelize, transaction) {
    await queryInterface.dropTable("refresh_tokens", { transaction });
  },
});
