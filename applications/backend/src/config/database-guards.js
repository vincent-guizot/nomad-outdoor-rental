function assertDestructiveAllowed(command, sequelize) {
  const production =
    process.env.NODE_ENV === "production" ||
    sequelize?.options.nomadEnvironment === "production";
  if (production && process.env.ALLOW_DESTRUCTIVE !== "yes") {
    throw new Error(
      `Refusing to ${command} in production (set ALLOW_DESTRUCTIVE=yes to override)`,
    );
  }
}

module.exports = { assertDestructiveAllowed };
