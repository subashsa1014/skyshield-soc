import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'skyshield',
  user: process.env.DB_USER || 'skyshield_user',
  password: process.env.DB_PASSWORD || 'skyshield_pass',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

pool.on('connect', () => {
  console.log('[DB] New client connected to PostgreSQL pool');
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected error on idle client', err);
});

export function initDb() {
  console.log('[DB] Initializing PostgreSQL connection pool...');
  return { pool };
}

export function query(poolClient, text, values) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    poolClient.query(text, values, (err, result) => {
      const duration = Date.now() - start;
      if (err) {
        console.error('[DB] Query error:', err.message);
        reject(err);
      } else {
        console.log('[DB] Query completed in', duration, 'ms, rows:', result.rowCount);
        resolve(result);
      }
    });
  });
}
