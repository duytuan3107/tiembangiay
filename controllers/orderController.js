const orderModel = require('../models/orderModel');
const userModel = require('../models/userModel');

async function createOrder(req, res, next) {
  try {
    const { userId, items, shippingAddress, paymentMethod, couponCode, discountAmount, note } = req.body;
    if (!userId || !items || !Array.isArray(items) || items.length === 0 || !shippingAddress) {
      return res.status(400).json({ message: 'Đơn hàng không hợp lệ.' });
    }

    const user = await userModel.getUserById(userId);
    if (!user) {
      return res.status(400).json({ message: 'Tài khoản không tồn tại hoặc đã hết hiệu lực. Vui lòng đăng nhập lại.' });
    }

    const result = await orderModel.createOrder({ userId, items, shippingAddress, paymentMethod, couponCode, discountAmount, note });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function getOrdersByUser(req, res, next) {
  try {
    const userId = parseInt(req.query.userId, 10);
    if (!userId || Number.isNaN(userId)) {
      return res.status(400).json({ message: 'User ID không hợp lệ.' });
    }

    const orders = await orderModel.getOrdersByUser(userId);
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

module.exports = { createOrder, getOrdersByUser };
