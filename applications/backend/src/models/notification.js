"use strict";

const { Model } = require("sequelize");

class Notification extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
        type: { type: DataTypes.TEXT, allowNull: false },
        title: { type: DataTypes.TEXT, allowNull: false },
        body: { type: DataTypes.TEXT, allowNull: false },
        link: { type: DataTypes.TEXT, allowNull: true },
        read: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
      {
        sequelize,
        modelName: "Notification",
        tableName: "notifications",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  }
}

module.exports = Notification;
