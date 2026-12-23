"use strict";

module.exports = (sequelize, DataTypes) => {
  const DiscountCode = sequelize.define(
    "DiscountCode",
    {
      code: { type: DataTypes.TEXT, primaryKey: true, allowNull: false },
      type: { type: DataTypes.TEXT, allowNull: false },
      value: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "discount_codes",
      underscored: true,
      timestamps: false,
    },
  );

  return DiscountCode;
};
