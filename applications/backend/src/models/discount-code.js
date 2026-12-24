"use strict";

const { Model } = require("sequelize");

class DiscountCode extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        code: { type: DataTypes.TEXT, primaryKey: true, allowNull: false },
        type: { type: DataTypes.TEXT, allowNull: false },
        value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "DiscountCode",
        tableName: "discount_codes",
        underscored: true,
        timestamps: false,
      },
    );
  }
}

module.exports = DiscountCode;
