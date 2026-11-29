DROP VIEW product_view;
DROP TRIGGER set_updated_at ON users;
ALTER TABLE users DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON categories;
ALTER TABLE categories DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON outdoor_activities;
ALTER TABLE outdoor_activities DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON outdoor_features;
ALTER TABLE outdoor_features DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON products;
ALTER TABLE products DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON product_images;
ALTER TABLE product_images DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON reviews;
ALTER TABLE reviews DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON questions;
ALTER TABLE questions DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON collections;
ALTER TABLE collections DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON journal_categories;
ALTER TABLE journal_categories DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON authors;
ALTER TABLE authors DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON topics;
ALTER TABLE topics DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON posts;
ALTER TABLE posts DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON cart_items;
ALTER TABLE cart_items DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON rental_cart_items;
ALTER TABLE rental_cart_items DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON wishlist_items;
ALTER TABLE wishlist_items DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON orders;
ALTER TABLE orders DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON order_items;
ALTER TABLE order_items DROP COLUMN updated_at, DROP COLUMN created_at;
DROP TRIGGER set_updated_at ON notifications;
ALTER TABLE notifications DROP COLUMN updated_at;
DROP TRIGGER set_updated_at ON subscribers;
ALTER TABLE subscribers DROP COLUMN updated_at;
DROP FUNCTION nomad_updated_at();
CREATE VIEW product_view AS
SELECT p.*,
  COALESCE((SELECT array_agg(a.slug ORDER BY pa.position) FROM product_activities pa JOIN outdoor_activities a ON a.id = pa.activity_id WHERE pa.product_id = p.id), '{}') AS activities,
  COALESCE((SELECT array_agg(f.slug ORDER BY pf.position) FROM product_features pf JOIN outdoor_features f ON f.id = pf.feature_id WHERE pf.product_id = p.id), '{}') AS feature_tags
FROM products p;
