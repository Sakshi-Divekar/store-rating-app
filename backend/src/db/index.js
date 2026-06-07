const { Pool } = require('pg');

const pool = new Pool({
  host:     process.env.DB_HOST || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  user:     process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  database: process.env.DB_NAME || 'store_rating',
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id         SERIAL PRIMARY KEY,
      name       VARCHAR(60)  NOT NULL,
      email      VARCHAR(255) NOT NULL UNIQUE,
      password   VARCHAR(255) NOT NULL,
      address    VARCHAR(400) NOT NULL,
      role       VARCHAR(20)  NOT NULL DEFAULT 'user'
                   CHECK (role IN ('admin','user','store_owner')),
      created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS stores (
      id         SERIAL PRIMARY KEY,
      name       VARCHAR(60)  NOT NULL,
      email      VARCHAR(255) NOT NULL UNIQUE,
      address    VARCHAR(400) NOT NULL,
      owner_id   INT REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ratings (
      id         SERIAL PRIMARY KEY,
      value      SMALLINT     NOT NULL CHECK (value BETWEEN 1 AND 5),
      user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      store_id   INT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, store_id)
    );
  `);
  console.log('✅ Database tables ready');
}

module.exports = { pool, initDB };
