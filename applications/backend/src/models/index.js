"use strict";

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const process = require("process");
const basename = path.basename(__filename);

class ModelRegistry {
  static cachedDb = null;

  static registerModels(sequelize) {
    const models = {};
    fs.readdirSync(__dirname)
      .filter(
        (file) =>
          file.indexOf(".") !== 0 &&
          file !== basename &&
          file.slice(-3) === ".js" &&
          file.indexOf(".test.js") === -1,
      )
      .forEach((file) => {
        const ModelClass = require(path.join(__dirname, file));
        if (typeof ModelClass.initModel === "function") {
          // Bind a fresh subclass per Sequelize instance so multiple connections never overwrite each other.
          const ScopedModel = class extends ModelClass {};
          Object.defineProperty(ScopedModel, "name", {
            value: ModelClass.name,
          });
          const model = ScopedModel.initModel(sequelize, Sequelize.DataTypes);
          models[model.name] = model;
        } else {
          const model = ModelClass(sequelize, Sequelize.DataTypes);
          models[model.name] = model;
        }
      });

    Object.keys(models).forEach((modelName) => {
      if (typeof models[modelName].associate === "function") {
        models[modelName].associate(models);
      }
    });
    return models;
  }

  static loadDefaultDb() {
    if (ModelRegistry.cachedDb) return ModelRegistry.cachedDb;
    const env = process.env.NODE_ENV || "development";
    const config = require("../config/config")[env];
    const sequelize = config.use_env_variable
      ? new Sequelize(process.env[config.use_env_variable], config)
      : new Sequelize(
          config.database,
          config.username,
          config.password,
          config,
        );
    const models = ModelRegistry.registerModels(sequelize);
    ModelRegistry.cachedDb = { ...models, sequelize, Sequelize };
    return ModelRegistry.cachedDb;
  }
}

module.exports = {
  ModelRegistry,
  registerModels: ModelRegistry.registerModels,
  get db() {
    return ModelRegistry.loadDefaultDb();
  },
};
