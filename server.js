require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

const staticRoot = path.join(__dirname);
app.use(express.static(staticRoot));

app.get('/', (req, res) => {
  res.sendFile(path.join(staticRoot, 'index.html'));
});

app.use((req, res, next) => {
  res.status(404).json({ message: 'Không tìm thấy API hoặc tệp tĩnh' });
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const publicMessage = err.publicMessage || err.message || 'Đã xảy ra lỗi. Vui lòng thử lại sau.';
  const responseMessage = status >= 500 && !err.publicMessage ? 'Đã xảy ra lỗi. Vui lòng thử lại sau.' : publicMessage;
  res.status(status).json({ message: responseMessage });
});

app.listen(PORT, () => {
  console.log(`TIEMBANGIAY backend đang chạy tại http://localhost:${PORT}`);
});
