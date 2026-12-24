"use strict";

const { assertDestructiveAllowed } = require("../config/database-guards");

const ENTITY_TABLES = [
  "users",
  "categories",
  "outdoor_activities",
  "outdoor_features",
  "products",
  "product_images",
  "reviews",
  "questions",
  "collections",
  "journal_categories",
  "authors",
  "topics",
  "posts",
  "cart_items",
  "rental_cart_items",
  "wishlist_items",
  "orders",
  "order_items",
  "notifications",
  "subscribers",
];

const FOREIGN_KEYS = [
  ["product_activities", "product_id", "products", "CASCADE"],
  ["product_activities", "activity_id", "outdoor_activities", "CASCADE"],
  ["product_features", "product_id", "products", "CASCADE"],
  ["product_features", "feature_id", "outdoor_features", "CASCADE"],
  ["product_images", "product_id", "products", "CASCADE"],
  ["reviews", "product_id", "products", "CASCADE"],
  ["reviews", "user_id", "users", "SET NULL"],
  ["questions", "product_id", "products", "CASCADE"],
  ["collection_products", "collection_id", "collections", "CASCADE"],
  ["collection_products", "product_id", "products", "CASCADE"],
  ["posts", "author_id", "authors", "SET NULL"],
  ["post_products", "post_id", "posts", "CASCADE"],
  ["post_products", "product_id", "products", "CASCADE"],
  ["cart_items", "user_id", "users", "CASCADE"],
  ["cart_items", "product_id", "products", "CASCADE"],
  ["cart_settings", "user_id", "users", "CASCADE"],
  ["rental_cart_items", "user_id", "users", "CASCADE"],
  ["rental_cart_items", "product_id", "products", "CASCADE"],
  ["wishlist_items", "user_id", "users", "CASCADE"],
  ["wishlist_items", "product_id", "products", "CASCADE"],
  ["orders", "user_id", "users", "CASCADE"],
  ["orders", "related_order_id", "orders", "SET NULL"],
  ["order_items", "order_id", "orders", "CASCADE"],
  ["order_items", "product_id", "products", "SET NULL"],
  ["notifications", "user_id", "users", "CASCADE"],
  ["refresh_tokens", "user_id", "users", "CASCADE"],
];

const PRODUCT_VIEW_SQL = `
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
        CREATE FUNCTION nomad_entity_uuid(entity text, key integer) RETURNS uuid
        LANGUAGE sql IMMUTABLE STRICT AS $$
          SELECT (substr(md5(entity), 1, 8) || '-0000-8000-8000-' || lpad(to_hex(key), 12, '0'))::uuid
        $$;
        DROP VIEW product_view;
      `);
      for (const [table, column] of FOREIGN_KEYS) {
        await q(`ALTER TABLE ${table} DROP CONSTRAINT ${table}_${column}_fkey;`);
      }
      for (const table of ENTITY_TABLES) {
        await q(`
          ALTER TABLE ${table} RENAME COLUMN id TO legacy_id;
          ALTER TABLE ${table} DROP CONSTRAINT ${table}_pkey, ADD UNIQUE (legacy_id), ADD COLUMN id uuid GENERATED ALWAYS AS (nomad_entity_uuid('${table}', legacy_id)) STORED PRIMARY KEY;
        `);
      }
      for (const [table, column, target] of FOREIGN_KEYS) {
        await q(
          `ALTER TABLE ${table} ALTER COLUMN ${column} TYPE uuid USING nomad_entity_uuid('${target}', ${column});`,
        );
      }
      for (const [table, column, target, onDelete] of FOREIGN_KEYS) {
        await q(
          `ALTER TABLE ${table} ADD FOREIGN KEY (${column}) REFERENCES ${target} (id) ON DELETE ${onDelete};`,
        );
      }
      await q(PRODUCT_VIEW_SQL);
    });
  },

  async down(queryInterface) {
    assertDestructiveAllowed("rollback", queryInterface.sequelize);
    await queryInterface.sequelize.transaction(async (transaction) => {
      const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
      await q("DROP VIEW product_view;");
      for (const [table, column] of FOREIGN_KEYS) {
        await q(`ALTER TABLE ${table} DROP CONSTRAINT ${table}_${column}_fkey;`);
      }
      for (const [table, column] of FOREIGN_KEYS) {
        await q(
          `ALTER TABLE ${table} ALTER COLUMN ${column} TYPE integer USING ('x' || right(${column}::text, 8))::bit(32)::integer;`,
        );
      }
      for (const table of ENTITY_TABLES) {
        await q(`
          ALTER TABLE ${table} DROP COLUMN id, DROP CONSTRAINT ${table}_legacy_id_key, ADD PRIMARY KEY (legacy_id);
          ALTER TABLE ${table} RENAME COLUMN legacy_id TO id;
        `);
      }
      for (const [table, column, target, onDelete] of FOREIGN_KEYS) {
        await q(
          `ALTER TABLE ${table} ADD FOREIGN KEY (${column}) REFERENCES ${target} (id) ON DELETE ${onDelete};`,
        );
      }
      await q(PRODUCT_VIEW_SQL);
      await q("DROP FUNCTION nomad_entity_uuid(text, integer);");
    });
  },
};
