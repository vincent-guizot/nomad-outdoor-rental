"use strict";

const { Model } = require("sequelize");

class User extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        name: { type: DataTypes.TEXT, allowNull: false },
        email: { type: DataTypes.TEXT, allowNull: false, unique: true },
        passwordHash: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: "password_hash",
        },
        avatar: { type: DataTypes.TEXT, allowNull: true },
        role: {
          type: DataTypes.ENUM("ADMIN", "MEMBER"),
          allowNull: false,
          defaultValue: "MEMBER",
        },
        title: {
          type: DataTypes.TEXT,
          allowNull: false,
          defaultValue: "Explorer",
        },
      },
      {
        sequelize,
        modelName: "User",
        tableName: "users",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Order)
      this.hasMany(models.Order, { foreignKey: "userId", as: "orders" });
    if (models.RefreshToken)
      this.hasMany(models.RefreshToken, {
        foreignKey: "userId",
        as: "refreshTokens",
      });
    if (models.Notification)
      this.hasMany(models.Notification, {
        foreignKey: "userId",
        as: "notifications",
      });
    if (models.UserAddress)
      this.hasMany(models.UserAddress, {
        foreignKey: "userId",
        as: "addresses",
      });
  }
}

module.exports = User;
