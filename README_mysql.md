# TIEMBANGIAY MySQL / phpMyAdmin Setup

## Mục đích
File `tiembangiay_mysql.sql` là cấu trúc database MySQL đầy đủ để bạn tạo trên phpMyAdmin.
Nó dùng được nếu bạn muốn quản lý dữ liệu bằng phpMyAdmin thay vì SQLite.

Bạn có thể cấu hình kết nối MySQL trong file `.env` bằng cách sao chép `.env.example`.
Nếu phpMyAdmin của bạn đang chạy ở cổng khác (ví dụ `3308`), hãy sửa `DB_PORT` tương ứng.

## Cách tạo database trên phpMyAdmin
1. Mở phpMyAdmin.
2. Tạo database mới, ví dụ tên `tiembangiay`.
3. Chọn collation `utf8mb4_unicode_ci`.
4. Chọn tab `Nhập` (Import).
5. Chọn file `tiembangiay_mysql.sql` và nhấn `Thực thi`.

## Cấu trúc chính
- `brands` - thương hiệu
- `categories` - danh mục
- `products` - sản phẩm
- `product_sizes` - size sản phẩm
- `users` - tài khoản khách hàng/admin
- `carts` / `cart_items` - giỏ hàng (nếu cần mở rộng)
- `orders` / `order_items` - đơn hàng và chi tiết đơn
- `reviews` - đánh giá

## Điều chỉnh để dùng với backend hiện tại
Hiện tại backend của bạn đã hỗ trợ MySQL qua `models/db.js`.
Nếu bạn muốn tiếp tục dùng MySQL, cần:

1. Cài thêm package `mysql2`:
   ```powershell
   npm install mysql2
   ```
2. Thay `models/db.js` bằng kết nối MySQL.
3. Cấu hình biến môi trường trong file `.env` hoặc shell:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME`
4. Nếu sản phẩm muốn dùng ảnh, trường `products.img_url` đã được tạo.
5. Trong query sản phẩm, backend nên trả `img_url AS img` để frontend không cần thay đổi.

## Nên sửa thêm
- Bổ sung dữ liệu ảnh vào cột `img_url`.
- Thêm trang quản lý đơn hàng / khách hàng nếu bạn muốn admin.
- Thêm kiểm tra bảo mật cho đăng nhập / đăng ký.
- Cải thiện hiển thị cart và trang thanh toán.

## Lưu ý
- Bạn có thể giữ file SQLite cũ nếu muốn. MySQL là tùy chọn chuyển đổi.
- Nếu cần, tôi có thể giúp bạn chuyển toàn bộ backend sang MySQL và cập nhật file `models/db.js`.
