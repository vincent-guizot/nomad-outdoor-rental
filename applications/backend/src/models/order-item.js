"use strict";

module.exports = (sequelize, DataTypes) => {
  const OrderItem = sequelize.define(
    "OrderItem",
    {
      id: { type: DataTypes.UUID, primaryKey: true },
      legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
      orderId: { type: DataTypes.UUID, allowNull: false, field: "order_id" },
      productId: { type: DataTypes.UUID, allowNull: true, field: "product_id" },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      name: { type: DataTypes.TEXT, allowNull: false },
      subtitle: { type: DataTypes.TEXT, allowNull: true },
      image: { type: DataTypes.TEXT, allowNull: true },
      qty: { type: DataTypes.INTEGER, allowNull: false },
      priceCents: { type: DataTypes.INTEGER, allowNull: false, field: "price_cents" },
      color: { type: DataTypes.TEXT, allowNull: true },
      size: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "order_items",
      underscored: true,
      timestamps: true,
    },
  );

  OrderItem.associate = (models) => {
    if (models.Order) OrderItem.belongsTo(models.Order, { foreignKey: "orderId", as: "order" });
    if (models.Product) OrderItem.belongsTo(models.Product, { foreignKey: "productId", as: "product" });
  };

  return OrderItem;
};
