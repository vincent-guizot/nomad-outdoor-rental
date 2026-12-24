"use strict";

const { Model } = require("sequelize");

class Order extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
        type: {
          type: DataTypes.ENUM("order", "rental", "return"),
          allowNull: false,
        },
        number: { type: DataTypes.TEXT, allowNull: false, unique: true },
        status: { type: DataTypes.TEXT, allowNull: false },
        paymentStatus: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: "payment_status",
        },
        subtotalCents: {
          type: DataTypes.INTEGER,
          allowNull: false,
          field: "subtotal_cents",
        },
        discountCents: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: "discount_cents",
        },
        discountCode: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: "discount_code",
        },
        shippingCents: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: "shipping_cents",
        },
        shippingMethod: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: "shipping_method",
        },
        taxCents: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: "tax_cents",
        },
        totalCents: {
          type: DataTypes.INTEGER,
          allowNull: false,
          field: "total_cents",
        },
        refundCents: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: "refund_cents",
        },
        feeCents: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: "fee_cents",
        },
        paymentMethod: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: "payment_method",
        },
        payment: { type: DataTypes.JSONB, allowNull: true },
        shippingAddress: {
          type: DataTypes.JSONB,
          allowNull: true,
          field: "shipping_address",
        },
        billingAddress: {
          type: DataTypes.JSONB,
          allowNull: true,
          field: "billing_address",
        },
        notes: { type: DataTypes.TEXT, allowNull: true },
        reason: { type: DataTypes.TEXT, allowNull: true },
        relatedOrderId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: "related_order_id",
        },
        pickupDate: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: "pickup_date",
        },
        returnDate: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          field: "return_date",
        },
        rentalDays: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: "rental_days",
        },
        deliveryMethod: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: "delivery_method",
        },
        pickupWindow: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: "pickup_window",
        },
        depositCents: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: "deposit_cents",
        },
        depositWaived: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          field: "deposit_waived",
        },
        shippedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: "shipped_at",
        },
        deliveredAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: "delivered_at",
        },
        completedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: "completed_at",
        },
        cancelledAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: "cancelled_at",
        },
        refundedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: "refunded_at",
        },
        returnedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: "returned_at",
        },
      },
      {
        sequelize,
        modelName: "Order",
        tableName: "orders",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
    if (models.OrderItem)
      this.hasMany(models.OrderItem, { foreignKey: "orderId", as: "items" });
  }
}

module.exports = Order;
