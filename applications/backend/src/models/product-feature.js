"use strict";

const { Model } = require("sequelize");

class ProductFeature extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        productId: {
          type: DataTypes.UUID,
          primaryKey: true,
          field: "product_id",
        },
        featureId: {
          type: DataTypes.UUID,
          primaryKey: true,
          field: "feature_id",
        },
        position: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        modelName: "ProductFeature",
        tableName: "product_features",
        underscored: true,
        timestamps: false,
      },
    );
  }

  static associate(models) {
    if (models.OutdoorFeature)
      this.belongsTo(models.OutdoorFeature, {
        foreignKey: "featureId",
        as: "feature",
      });
    if (models.Product)
      this.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });
  }
}

module.exports = ProductFeature;
