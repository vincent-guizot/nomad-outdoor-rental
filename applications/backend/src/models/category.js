"use strict";

const { Model } = require("sequelize");

class Category extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        icon: { type: DataTypes.TEXT, allowNull: true },
        tagline: { type: DataTypes.TEXT, allowNull: true },
        image: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "Category",
        tableName: "categories",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Product)
      this.hasMany(models.Product, {
        foreignKey: "category",
        sourceKey: "slug",
        as: "products",
      });
  }
}

module.exports = Category;
