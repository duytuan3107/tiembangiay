const crypto = require('crypto');
const db = require('./db');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function getUserByEmail(email) {
  const sql = `SELECT id, full_name, email, phone, address, avatar_url, role, is_active, created_at, last_login, password_hash FROM users WHERE email = ?`;
  return db.get(sql, [email]);
}

async function getUserById(id) {
  const sql = `SELECT id, full_name, email, phone, address, avatar_url, role, is_active, created_at, last_login FROM users WHERE id = ?`;
  return db.get(sql, [id]);
}

async function createUser({ full_name, email, phone, password, address }) {
  const passwordHash = hashPassword(password);
  const sql = `
    INSERT INTO users (full_name, email, phone, password_hash, address)
    VALUES (?, ?, ?, ?, ?)
  `;

  const result = await db.run(sql, [full_name, email, phone, passwordHash, address]);
  return {
    id: result.insertId,
    full_name,
    email,
    phone,
    address,
    role: 'customer'
  };
}

function verifyPassword(password, passwordHash) {
  return hashPassword(password) === passwordHash;
}

async function updateLastLogin(userId) {
  await db.run('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [userId]);
  return true;
}

module.exports = { getUserByEmail, getUserById, createUser, verifyPassword, updateLastLogin };
