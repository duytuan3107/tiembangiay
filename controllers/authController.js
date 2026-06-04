const userModel = require('../models/userModel');

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email và mật khẩu là bắt buộc.' });
    }

    const user = await userModel.getUserByEmail(email);
    if (!user || !userModel.verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }

    await userModel.updateLastLogin(user.id);
    const { password_hash, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    next(error);
  }
}

async function register(req, res, next) {
  try {
    const { full_name, email, phone, password, address } = req.body;
    if (!full_name || !email || !password || !address) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đủ thông tin đăng ký.' });
    }

    const existing = await userModel.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email này đã được sử dụng.' });
    }

    const newUser = await userModel.createUser({ full_name, email, phone, password, address });
    res.status(201).json(newUser);
  } catch (error) {
    next(error);
  }
}

module.exports = { login, register };
