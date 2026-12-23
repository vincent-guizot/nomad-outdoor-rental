"use strict";

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.UUID, primaryKey: true },
      legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
      name: { type: DataTypes.TEXT, allowNull: false },
      email: { type: DataTypes.TEXT, allowNull: false, unique: true },
      passwordHash: { type: DataTypes.TEXT, allowNull: false, field: "password_hash" },
      avatar: { type: DataTypes.TEXT, allowNull: true },
      role: { type: DataTypes.ENUM("ADMIN", "MEMBER"), allowNull: false, defaultValue: "MEMBER" },
      title: { type: DataTypes.TEXT, allowNull: false, defaultValue: "Explorer" },
    },
    {
      tableName: "users",
      underscored: true,
      timestamps: true,
    },
  );

  User.associate = (models) => {
    if (models.Order) User.hasMany(models.Order, { foreignKey: "userId", as: "orders" });
    if (models.RefreshToken) User.hasMany(models.RefreshToken, { foreignKey: "userId", as: "refreshTokens" });
    if (models.Notification) User.hasMany(models.Notification, { foreignKey: "userId", as: "notifications" });
  };

  return User;
};
