"use strict";

const { assertDestructiveAllowed } = require("../config/database-guards");

const TIMESTAMP_TABLES = [
  ["users", false],
  ["categories", true],
  ["outdoor_activities", true],
  ["outdoor_features", true],
  ["products", false],
  ["product_images", true],
  ["reviews", false],
  ["questions", false],
  ["collections", true],
  ["journal_categories", true],
  ["authors", true],
  ["topics", true],
  ["posts", true],
  ["cart_items", true],
  ["rental_cart_items", true],
  ["wishlist_items", false],
  ["orders", false],
  ["order_items", true],
  ["notifications", false],
  ["subscribers", false],
];

const PRODUCT_VIEW_SQL = `
  DROP VIEW product_view;
  CREATE VIEW product_view AS
  SELECT p.*,
    COALESCE((SELECT array_agg(a.slug ORDER BY pa.position) FROM product_activities pa JOIN outdoor_activities a ON a.id = pa.activity_id WHERE pa.product_id = p.id), '{}') AS activities,
    COALESCE((SELECT array_agg(f.slug ORDER BY pf.position) FROM product_features pf JOIN outdoor_features f ON f.id = pf.feature_id WHERE pf.product_id = p.id), '{}') AS feature_tags
  FROM products p;
`;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
      await q(`
        CREATE FUNCTION nomad_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
          NEW.updated_at = now();
          RETURN NEW;
        END $$;
      `);
      for (const [table, addCreated] of TIMESTAMP_TABLES) {
        if (addCreated) {
          await q(`ALTER TABLE ${table} ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();`);
        }
        await q(`
          ALTER TABLE ${table} ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
          UPDATE ${table} SET updated_at = created_at;
          CREATE TRIGGER set_updated_at BEFORE UPDATE ON ${table} FOR EACH ROW EXECUTE FUNCTION nomad_updated_at();
        `);
      }
      await q(PRODUCT_VIEW_SQL);
    });
  },

  async down(queryInterface) {
    assertDestructiveAllowed("rollback", queryInterface.sequelize);
    await queryInterface.sequelize.transaction(async (transaction) => {
      const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
      await q("DROP VIEW product_view;");
      for (const [table, addedCreated] of TIMESTAMP_TABLES) {
        await q(`DROP TRIGGER set_updated_at ON ${table};`);
        await q(`ALTER TABLE ${table} DROP COLUMN updated_at${addedCreated ? ", DROP COLUMN created_at" : ""};`);
      }
      await q("DROP FUNCTION nomad_updated_at();");
      await q(`
        CREATE VIEW product_view AS
        SELECT p.*,
          COALESCE((SELECT array_agg(a.slug ORDER BY pa.position) FROM product_activities pa JOIN outdoor_activities a ON a.id = pa.activity_id WHERE pa.product_id = p.id), '{}') AS activities,
          COALESCE((SELECT array_agg(f.slug ORDER BY pf.position) FROM product_features pf JOIN outdoor_features f ON f.id = pf.feature_id WHERE pf.product_id = p.id), '{}') AS feature_tags
        FROM products p;
      `);
    });
  },
};
