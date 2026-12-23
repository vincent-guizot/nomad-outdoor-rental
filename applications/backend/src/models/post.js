"use strict";

module.exports = (sequelize, DataTypes) => {
  const Post = sequelize.define(
    "Post",
    {
      id: { type: DataTypes.UUID, primaryKey: true },
      legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
      slug: { type: DataTypes.TEXT, allowNull: false, unique: true },
      title: { type: DataTypes.TEXT, allowNull: false },
      excerpt: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
      category: { type: DataTypes.TEXT, allowNull: false },
      topic: { type: DataTypes.TEXT, allowNull: true },
      authorId: { type: DataTypes.UUID, allowNull: true, field: "author_id" },
      publishedAt: { type: DataTypes.DATE, allowNull: false, field: "published_at" },
      readTime: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5, field: "read_time" },
      cover: { type: DataTypes.TEXT, allowNull: true },
      featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      editorsPick: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "editors_pick" },
      trendingRank: { type: DataTypes.INTEGER, allowNull: true, field: "trending_rank" },
      location: { type: DataTypes.TEXT, allowNull: true },
      content: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    },
    {
      tableName: "posts",
      underscored: true,
      timestamps: true,
    },
  );

  return Post;
};
