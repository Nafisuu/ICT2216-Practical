CREATE TABLE common_passwords (
  password TEXT
);
COPY common_passwords(password) FROM '/data/100k-most-used-passwords-NCSC.txt';
CREATE INDEX idx_common_passwords ON common_passwords (password);

CREATE TABLE users (
  username TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);