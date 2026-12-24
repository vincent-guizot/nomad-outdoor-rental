"use strict";

const { Model } = require("sequelize");

class Collection extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        badge: { type: DataTypes.TEXT, allowNull: true },
        image: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "Collection",
        tableName: "collections",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.CollectionProduct)
      this.hasMany(models.CollectionProduct, {
        foreignKey: "collectionId",
        as: "items",
      });
  }
}

module.exports = Collection;
