"use strict";

const { Model } = require("sequelize");

class Topic extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        icon: { type: DataTypes.TEXT, allowNull: true },
      },
      {
        sequelize,
        modelName: "Topic",
        tableName: "topics",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.Post)
      this.hasMany(models.Post, {
        foreignKey: "topic",
        sourceKey: "slug",
        as: "posts",
      });
  }
}

module.exports = Topic;
