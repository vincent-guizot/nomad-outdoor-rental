"use strict";

const { Model } = require("sequelize");

class PostProduct extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        postId: { type: DataTypes.UUID, primaryKey: true, field: "post_id" },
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
        modelName: "PostProduct",
        tableName: "post_products",
        underscored: true,
        timestamps: false,
      },
    );
  }

  static associate(models) {
    if (models.Post)
      this.belongsTo(models.Post, { foreignKey: "postId", as: "post" });
    if (models.Product)
      this.belongsTo(models.Product, {
        foreignKey: "productId",
        as: "product",
      });
  }
}

module.exports = PostProduct;
