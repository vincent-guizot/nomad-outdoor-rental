"use strict";

const { Model } = require("sequelize");

class JournalCategory extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        label: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "JournalCategory",
        tableName: "journal_categories",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Post)
      this.hasMany(models.Post, {
        foreignKey: "category",
        sourceKey: "slug",
        as: "posts",
      });
  }
}

module.exports = JournalCategory;
