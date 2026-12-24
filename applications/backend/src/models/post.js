"use strict";

const { Model } = require("sequelize");

class Post extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
        title: { type: DataTypes.TEXT, allowNull: false },
        excerpt: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
        category: { type: DataTypes.TEXT, allowNull: false },
        topic: { type: DataTypes.TEXT, allowNull: true },
        authorId: { type: DataTypes.UUID, allowNull: true, field: "author_id" },
        publishedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: "published_at",
        },
        readTime: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 5,
          field: "read_time",
        },
        cover: { type: DataTypes.TEXT, allowNull: true },
        featured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        editorsPick: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: "editors_pick",
        },
        trendingRank: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: "trending_rank",
        },
        location: { type: DataTypes.TEXT, allowNull: true },
        content: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      },
      {
        sequelize,
        modelName: "Post",
        tableName: "posts",
        underscored: true,
        timestamps: true,
      },
    );
  }
  static associate(models) {
    if (models.Author)
      this.belongsTo(models.Author, { foreignKey: "authorId", as: "author" });
    if (models.JournalCategory)
      this.belongsTo(models.JournalCategory, {
        foreignKey: "category",
        targetKey: "slug",
        as: "categoryInfo",
      });
    if (models.Topic)
      this.belongsTo(models.Topic, {
        foreignKey: "topic",
        targetKey: "slug",
        as: "topicInfo",
      });
    if (models.PostProduct)
      this.hasMany(models.PostProduct, {
        foreignKey: "postId",
        as: "postProducts",
      });
  }
}

module.exports = Post;
