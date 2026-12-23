"use strict";

module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define(
    "Product",
    {
      id: { type: DataTypes.UUID, primaryKey: true },
      legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
      slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
      name: { type: DataTypes.TEXT, allowNull: false },
      brand: { type: DataTypes.TEXT, allowNull: false },
      category: { type: DataTypes.TEXT, allowNull: false },
      subcategory: { type: DataTypes.TEXT, allowNull: true },
      subtitle: { type: DataTypes.TEXT, allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
      priceCents: { type: DataTypes.INTEGER, allowNull: false, field: "price_cents" },
      rentPriceCents: { type: DataTypes.INTEGER, allowNull: true, field: "rent_price_cents" },
      isRentable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "is_rentable" },
      stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      rentalStock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "rental_stock" },
      inStock: { type: DataTypes.BOOLEAN, field: "in_stock" },
      colors: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
      sizes: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
      rating: { type: DataTypes.DECIMAL(2, 1), allowNull: false, defaultValue: 0 },
      reviewCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: "review_count" },
      badge: { type: DataTypes.TEXT, allowNull: true },
      featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      featuredRank: { type: DataTypes.INTEGER, allowNull: true, field: "featured_rank" },
      rentRank: { type: DataTypes.INTEGER, allowNull: true, field: "rent_rank" },
      image: { type: DataTypes.TEXT, allowNull: true },
      fallbackIcon: { type: DataTypes.TEXT, allowNull: true, field: "fallback_icon" },
      specs: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      features: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
      featureHighlights: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: "feature_highlights" },
      included: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      overview: { type: DataTypes.JSONB, allowNull: true },
    },
    {
      tableName: "products",
      underscored: true,
      timestamps: true,
    },
  );

  Product.associate = (models) => {
    if (models.Category) Product.belongsTo(models.Category, { foreignKey: "category", targetKey: "slug", as: "categoryRef" });
  };

  return Product;
};
