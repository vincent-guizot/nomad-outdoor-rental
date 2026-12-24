"use strict";

const { Model } = require("sequelize");

class Subscriber extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, autoIncrement: true },
        legacyId: { type: DataTypes.INTEGER, field: "legacy_id" },
        email: { type: DataTypes.TEXT, allowNull: false, unique: true },
        source: {
          type: DataTypes.TEXT,
          allowNull: false,
          defaultValue: "footer",
        },
      },
      {
        sequelize,
        modelName: "Subscriber",
        tableName: "subscribers",
        underscored: true,
        timestamps: true,
      },
    );
  }
}

module.exports = Subscriber;
