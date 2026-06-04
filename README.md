# TIEMBANGIAY Backend Files

Các file backend MVC đã được tạo dưới đường dẫn:

`C:\Users\admin\tiembangiay_backend_files`

## Nội dung

- `package.json` — cấu hình Node.js + dependencies
- `server.js` — server Express chính
- `models/db.js` — khởi tạo SQLite từ schema `tiembangiay_database.sql`
- `models/productModel.js` — truy vấn danh sách sản phẩm
- `models/userModel.js` — đăng ký / đăng nhập user
- `models/orderModel.js` — tạo đơn hàng và lưu chi tiết
- `controllers/*` — controller xử lý request
- `routes/*` — định nghĩa API endpoint
- `script.backend.js` — frontend gọi API

## Lưu ý

- Thư mục workspace gốc đang nằm trên ổ `E:` và hiện tại không thể ghi file từ môi trường này do hạn chế quyền truy cập.
- Bạn cần di chuyển project sang ổ có thể ghi được (ví dụ `C:`), hoặc cấp quyền ghi cho thư mục `E:\tiembangiay` trước khi copy những file này vào workspace.
- Khi đã có quyền, copy các file từ `C:\Users\admin\tiembangiay_backend_files` vào `E:\tiembangiay\tiembangiay_site`.

## Chạy backend

1. Mở terminal trong thư mục backend
2. `npm install`
3. `npm start`

Frontend `index.html` đã cập nhật để load `script.backend.js`.

## Mở nhanh dự án trên Windows

1. Mở thư mục `e:\tiembangiay\tiembangiay_site`.
2. Nháy đúp vào file `start-server.bat`.
3. Một cửa sổ command prompt mới sẽ mở và khởi động server.
4. Mở trình duyệt vào `http://localhost:3000`.

> Lần đầu tiên, nếu chưa cài dependencies, chạy `npm install` một lần trước khi nháy đúp.
