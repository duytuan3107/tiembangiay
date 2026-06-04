const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const MYSQL_HOST = process.env.DB_HOST || 'localhost';
const MYSQL_PORT = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306;
const MYSQL_USER = process.env.DB_USER || 'root';
const MYSQL_PASSWORD = process.env.DB_PASSWORD || '';
const MYSQL_DATABASE = process.env.DB_NAME || 'tiembangiay';
const SCHEMA_FILE = path.join(__dirname, '..', 'tiembangiay_mysql.sql');

const pool = mysql.createPool({
  host: MYSQL_HOST,
  port: MYSQL_PORT,
  user: MYSQL_USER,
  password: MYSQL_PASSWORD,
  database: MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci'
});

console.log('MySQL backend config:', {
  host: MYSQL_HOST,
  port: MYSQL_PORT,
  user: MYSQL_USER,
  database: MYSQL_DATABASE
});

async function initializeDatabase() {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      'SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
      [MYSQL_DATABASE, 'products']
    );

    if (rows[0].count === 0) {
      if (!fs.existsSync(SCHEMA_FILE)) {
        console.error('Không tìm thấy schema MySQL:', SCHEMA_FILE);
        process.exit(1);
      }

      const schemaSql = fs.readFileSync(SCHEMA_FILE, 'utf8');
      const statements = schemaSql
        .split(/;\s*\n/)
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0);

      for (const statement of statements) {
        await connection.query(statement);
      }

      console.log('MySQL database đã được khởi tạo từ schema.');
    }
  } finally {
    connection.release();
  }
}

initializeDatabase().catch(error => {
  console.error('Không thể khởi tạo MySQL:', error.message || error);
  process.exit(1);
});

const db = {
  query: (...args) => pool.query(...args),
  all: async (sql, params = []) => {
    const [rows] = await pool.query(sql, params);
    return rows;
  },
  get: async (sql, params = []) => {
    const [rows] = await pool.query(sql, params);
    return rows[0];
  },
  run: async (sql, params = []) => {
    const [result] = await pool.query(sql, params);
    return result;
  },
  getConnection: async () => pool.getConnection(),
  end: async () => pool.end()
};

module.exports = db;
