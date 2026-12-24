"use strict";

const { Model } = require("sequelize");

class WishlistItem extends Model {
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
      },
      {
        sequelize,
        modelName: "WishlistItem",
        tableName: "wishlist_items",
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

module.exports = WishlistItem;
