"use strict";

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const process = require("process");
const basename = path.basename(__filename);

function registerModels(sequelize) {
  const models = {};
  fs.readdirSync(__dirname)
    .filter((file) => file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js" && file.indexOf(".test.js") === -1)
    .forEach((file) => {
      const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
      models[model.name] = model;
    });

  Object.keys(models).forEach((modelName) => {
    if (models[modelName].associate) {
      models[modelName].associate(models);
    }
  });
  return models;
}

let cachedDb = null;
function loadDefaultDb() {
  if (cachedDb) return cachedDb;
  const env = process.env.NODE_ENV || "development";
  const config = require("../config/config")[env];
  const sequelize = config.use_env_variable
    ? new Sequelize(process.env[config.use_env_variable], config)
    : new Sequelize(config.database, config.username, config.password, config);
  const models = registerModels(sequelize);
  cachedDb = { ...models, sequelize, Sequelize };
  return cachedDb;
}

module.exports = {
  registerModels,
  get db() {
    return loadDefaultDb();
  },
};
