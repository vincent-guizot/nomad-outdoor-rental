const { sqlMigration } = require("./lib/sql-migration");

module.exports = sqlMigration("0001_initial_schema");
