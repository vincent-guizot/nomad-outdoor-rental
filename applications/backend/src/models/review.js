"use strict";

const { Model } = require("sequelize");

class Review extends Model {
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
        userId: { type: DataTypes.UUID, allowNull: true, field: "user_id" },
        userName: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: "user_name",
        },
        rating: { type: DataTypes.SMALLINT, allowNull: false },
        title: { type: DataTypes.TEXT, allowNull: true },
        body: { type: DataTypes.TEXT, allowNull: false },
      },
      {
        sequelize,
        modelName: "Review",
        tableName: "reviews",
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
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  }
}

module.exports = Review;
