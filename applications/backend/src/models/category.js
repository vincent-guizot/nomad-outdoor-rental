"use strict";

module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define(
    "Category",
    {
      id: { type: DataTypes.UUID, primaryKey: true },
      legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
      slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
      name: { type: DataTypes.TEXT, allowNull: false },
      icon: { type: DataTypes.TEXT, allowNull: true },
      tagline: { type: DataTypes.TEXT, allowNull: true },
      image: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "categories",
      underscored: true,
      timestamps: true,
    },
  );

  Category.associate = (models) => {
    if (models.Product) Category.hasMany(models.Product, { foreignKey: "category", sourceKey: "slug", as: "products" });
  };

  return Category;
};
