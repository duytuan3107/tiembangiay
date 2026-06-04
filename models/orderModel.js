const db = require('./db');

async function createOrder({ userId, items, shippingAddress, paymentMethod, couponCode, discountAmount = 0, note = null }) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new Error('Danh sách sản phẩm không hợp lệ.');
  }

  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const insertOrderSql = `
      INSERT INTO orders (user_id, status, total_amount, discount_amount, shipping_fee, payment_method, payment_status, shipping_address, note, coupon_code)
      VALUES (?, 'pending', ?, ?, 30000, ?, 'unpaid', ?, ?, ?)
    `;

    console.log('Creating order for userId=', userId, 'items=', items.length, 'total=', totalAmount);
    const [orderResult] = await connection.query(insertOrderSql, [userId, totalAmount, discountAmount, paymentMethod, shippingAddress, note, couponCode]);
    const orderId = orderResult.insertId;
    console.log('Created order id=', orderId);

    const insertItemSql = `
      INSERT INTO order_items (order_id, product_id, size, quantity, unit_price)
      VALUES (?, ?, ?, ?, ?)
    `;

    for (const item of items) {
      await connection.query(insertItemSql, [orderId, item.productId, item.size || 42, item.quantity, item.unitPrice]);
    }

    await connection.commit();
    return { orderId, userId, totalAmount, discountAmount, paymentMethod, shippingAddress, couponCode };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getOrdersByUser(userId) {
  const sql = `
    SELECT
      o.id AS orderId,
      o.status,
      o.total_amount AS totalAmount,
      o.discount_amount AS discountAmount,
      o.shipping_fee AS shippingFee,
      o.payment_method AS paymentMethod,
      o.payment_status AS paymentStatus,
      o.shipping_address AS shippingAddress,
      o.coupon_code AS couponCode,
      o.created_at AS createdAt,
      oi.product_id AS productId,
      oi.size AS size,
      oi.quantity AS quantity,
      oi.unit_price AS unitPrice,
      p.name AS productName,
      p.emoji AS productEmoji
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN products p ON p.id = oi.product_id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC, o.id DESC
  `;

  const rows = await db.all(sql, [userId]);
  const ordersMap = {};
  rows.forEach(row => {
    if (!ordersMap[row.orderId]) {
      ordersMap[row.orderId] = {
        orderId: row.orderId,
        orderCode: `TBGAY${row.orderId}`,
        status: row.status,
        totalAmount: row.totalAmount,
        discountAmount: row.discountAmount,
        shippingFee: row.shippingFee,
        paymentMethod: row.paymentMethod,
        paymentStatus: row.paymentStatus,
        shippingAddress: row.shippingAddress,
        couponCode: row.couponCode,
        createdAt: row.createdAt,
        items: []
      };
    }
    ordersMap[row.orderId].items.push({
      productId: row.productId,
      name: row.productName,
      emoji: row.productEmoji,
      size: row.size,
      quantity: row.quantity,
      unitPrice: row.unitPrice
    });
  });
  return Object.values(ordersMap);
}

module.exports = { createOrder, getOrdersByUser };
