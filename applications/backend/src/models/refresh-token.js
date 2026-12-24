"use strict";

const { Model } = require("sequelize");

class RefreshToken extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        tokenHash: {
          type: DataTypes.TEXT,
          primaryKey: true,
          field: "token_hash",
        },
        userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
        expiresAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: "expires_at",
        },
      },
      {
        sequelize,
        modelName: "RefreshToken",
        tableName: "refresh_tokens",
        underscored: true,
        timestamps: false,
      },
    );
  }

  static associate(models) {
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  }
}

module.exports = RefreshToken;
