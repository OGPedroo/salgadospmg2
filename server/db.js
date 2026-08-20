const { Pool } = require('pg');
const path = require('path');
const dotenv = require('dotenv');

// Carrega o .env localizado na pasta server ou na raiz
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const pool = new Pool({
  host: process.env.DB_HOST,
  port: 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
  max: 20
});

async function initDatabase() {
  await pool.connect();
  console.log('Conectado no banco de dados');
}

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  initDatabase
};
