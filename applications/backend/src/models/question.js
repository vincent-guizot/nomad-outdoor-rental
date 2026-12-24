"use strict";

const { Model } = require("sequelize");

class Question extends Model {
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
        userName: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: "user_name",
        },
        question: { type: DataTypes.TEXT, allowNull: false },
        answer: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "Question",
        tableName: "questions",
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
  }
}

module.exports = Question;
