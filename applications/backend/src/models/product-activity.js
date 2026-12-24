"use strict";

const { Model } = require("sequelize");

class ProductActivity extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        productId: {
          type: DataTypes.UUID,
          primaryKey: true,
          field: "product_id",
        },
        activityId: {
          type: DataTypes.UUID,
          primaryKey: true,
          field: "activity_id",
        },
        position: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        modelName: "ProductActivity",
        tableName: "product_activities",
        underscored: true,
        timestamps: false,
      },
    );
  }

  static associate(models) {
    if (models.OutdoorActivity)
      this.belongsTo(models.OutdoorActivity, {
        foreignKey: "activityId",
        as: "activity",
      });
    if (models.Product)
      this.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });
  }
}

module.exports = ProductActivity;
