"use strict";

const { Model } = require("sequelize");

class CartItem extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
        productId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: "product_id",
        },
        qty: { type: DataTypes.INTEGER, allowNull: false },
        color: { type: DataTypes.TEXT, allowNull: true },
        size: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "CartItem",
        tableName: "cart_items",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
    if (models.Product)
      this.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });
  }
}

module.exports = CartItem;
