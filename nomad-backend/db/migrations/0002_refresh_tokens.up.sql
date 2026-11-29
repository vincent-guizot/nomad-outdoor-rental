CREATE TABLE refresh_tokens (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX refresh_tokens_expiry ON refresh_tokens(expires_at);
