const db = require('./db');

async function getAllProducts() {
  const sql = `
    SELECT p.id,
           p.name,
           b.name AS brand,
           c.slug AS cat,
           c.name AS category,
           p.gender,
           p.price,
           p.old_price AS oldPrice,
           p.badge,
           p.emoji,
           p.description,
           p.stock,
           p.rating,
           p.review_count AS reviewCount,
           p.is_active AS isActive
    FROM products p
    JOIN brands b ON p.brand_id = b.id
    JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
    ORDER BY p.id;
  `;

  return db.all(sql, []);
}

module.exports = { getAllProducts };
