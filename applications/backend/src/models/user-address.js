"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserAddress = sequelize.define(
    "UserAddress",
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
      postalCode: { type: DataTypes.TEXT, allowNull: false, field: "postal_code" },
      country: { type: DataTypes.TEXT, allowNull: false, defaultValue: "Indonesia" },
      isDefault: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: "is_default" },
    },
    {
      tableName: "user_addresses",
      underscored: true,
      timestamps: true,
    },
  );

  UserAddress.associate = (models) => {
    if (models.User) UserAddress.belongsTo(models.User, { foreignKey: "userId", as: "user" });
  };

  return UserAddress;
};
