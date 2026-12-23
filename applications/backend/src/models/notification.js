"use strict";

module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define(
    "Notification",
    {
      id: { type: DataTypes.UUID, primaryKey: true },
      legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
      userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
      type: { type: DataTypes.TEXT, allowNull: false },
      title: { type: DataTypes.TEXT, allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false },
      link: { type: DataTypes.TEXT, allowNull: true },
      read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    {
      tableName: "notifications",
      underscored: true,
      timestamps: true,
    },
  );

  Notification.associate = (models) => {
    if (models.User) Notification.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  };

  return Notification;
};
