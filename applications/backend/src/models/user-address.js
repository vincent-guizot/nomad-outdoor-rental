"use strict";

const { Model } = require("sequelize");

class UserAddress extends Model {
  static initModel(sequelize, DataTypes) {
    return this.init(
      {
        id: {
          type: DataTypes.UUID,
          primaryKey: true,
          defaultValue: DataTypes.UUIDV4,
        },
        userId: { type: DataTypes.UUID, allowNull: false, field: "user_id" },
        label: { type: DataTypes.TEXT, allowNull: true },
        name: { type: DataTypes.TEXT, allowNull: false },
        phone: { type: DataTypes.TEXT, allowNull: false },
        address: { type: DataTypes.TEXT, allowNull: false },
        city: { type: DataTypes.TEXT, allowNull: false },
        postalCode: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: "postal_code",
        },
        country: {
          type: DataTypes.TEXT,
          allowNull: false,
          defaultValue: "Indonesia",
        },
        isDefault: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: "is_default",
        },
      },
      {
        sequelize,
        modelName: "UserAddress",
        tableName: "user_addresses",
        underscored: true,
        timestamps: true,
      },
    );
  }

  static associate(models) {
    if (models.User)
      this.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  }
}

module.exports = UserAddress;
