const { Pool } = require("pg");

let pool;

function getPool() {
  if (!pool) {
    const {
      PGHOST,
      PGPORT,
      PGUSER,
      PGPASSWORD,
      PGDATABASE,
    } = process.env;

    pool = new Pool({
      host: PGHOST,
      port: PGPORT ? Number(PGPORT) : 5432,
      user: PGUSER,
      password: PGPASSWORD,
      database: PGDATABASE,
      max: 5,
      idleTimeoutMillis: 30000,
    });
  }

  return pool;
}

module.exports = {
  getPool,
};

