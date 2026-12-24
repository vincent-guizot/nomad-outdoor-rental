"use strict";

const { Model } = require("sequelize");

class OutdoorFeature extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        icon: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "OutdoorFeature",
        tableName: "outdoor_features",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Product && models.ProductFeature) {
      this.belongsToMany(models.Product, {
        through: models.ProductFeature,
        foreignKey: "featureId",
        otherKey: "productId",
        as: "products",
      });
    }
  }
}

module.exports = OutdoorFeature;
