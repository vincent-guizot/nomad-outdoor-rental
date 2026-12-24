"use strict";

const { Model } = require("sequelize");

class CartSetting extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        userId: { type: DataTypes.UUID, primaryKey: true, field: "user_id" },
        discountCode: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: "discount_code",
        },
      },
      {
        sequelize,
        modelName: "CartSetting",
        tableName: "cart_settings",
        underscored: true,
        timestamps: false,
      },
    );
  }

  static associate(models) {
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
    if (models.DiscountCode)
      this.belongsTo(models.DiscountCode, {
        foreignKey: "discountCode",
        targetKey: "code",
        as: "discount",
      });
  }
}

module.exports = CartSetting;
