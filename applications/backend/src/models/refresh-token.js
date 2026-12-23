"use strict";

module.exports = (sequelize, DataTypes) => {
  const RefreshToken = sequelize.define(
    "RefreshToken",
    {
      tokenHash: { type: DataTypes.TEXT, primaryKey: true, field: "token_hash" },
      userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
      expiresAt: { type: DataTypes.DATE, allowNull: false, field: "expires_at" },
    },
    {
      tableName: "refresh_tokens",
      underscored: true,
      timestamps: false,
    },
  );

  RefreshToken.associate = (models) => {
    if (models.User) RefreshToken.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  };

  return RefreshToken;
};
