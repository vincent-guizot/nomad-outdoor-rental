"use strict";

const { Model } = require("sequelize");

class CollectionProduct extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        collectionId: {
          type: DataTypes.UUID,
          primaryKey: true,
          field: "collection_id",
        },
        productId: {
          type: DataTypes.UUID,
          primaryKey: true,
          field: "product_id",
        },
        position: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        modelName: "CollectionProduct",
        tableName: "collection_products",
        underscored: true,
        timestamps: false,
      },
    );
  }

  static associate(models) {
    if (models.Collection)
      this.belongsTo(models.Collection, {
        foreignKey: "collectionId",
        as: "collection",
      });
    if (models.Product)
      this.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });
  }
}

module.exports = CollectionProduct;
