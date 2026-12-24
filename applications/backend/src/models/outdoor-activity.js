"use strict";

const { Model } = require("sequelize");

class OutdoorActivity extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        icon: { type: DataTypes.TEXT, allowNull: true },
        description: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "OutdoorActivity",
        tableName: "outdoor_activities",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Product && models.ProductActivity) {
      this.belongsToMany(models.Product, {
        through: models.ProductActivity,
        foreignKey: "activityId",
        otherKey: "productId",
        as: "products",
      });
    }
  }
}

module.exports = OutdoorActivity;
