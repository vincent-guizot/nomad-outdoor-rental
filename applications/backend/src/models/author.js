"use strict";

const { Model } = require("sequelize");

class Author extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        avatar: { type: DataTypes.TEXT, allowNull: true },
        bio: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "Author",
        tableName: "authors",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Post)
      this.hasMany(models.Post, { foreignKey: "authorId", as: "posts" });
  }
}

module.exports = Author;
