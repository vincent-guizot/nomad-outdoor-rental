"use strict";

const { Model } = require("sequelize");

class ProductImage extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        productId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: "product_id",
        },
        url: { type: DataTypes.TEXT, allowNull: false },
        alt: { type: DataTypes.TEXT, allowNull: true },
        sortOrder: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
          field: "sort_order",
        },
        isPrimary: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: "is_primary",
        },
      },
      {
        sequelize,
        modelName: "ProductImage",
        tableName: "product_images",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Product)
      this.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });
  }
}

module.exports = ProductImage;
