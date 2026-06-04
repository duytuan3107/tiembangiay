-- TIEMBANGIAY MySQL Database Schema for phpMyAdmin
-- Import this file into phpMyAdmin after creating a database named `tiembangiay`.

CREATE DATABASE IF NOT EXISTS `tiembangiay`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `tiembangiay`;

DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `carts`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `product_sizes`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `brands`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `brands` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `logo_url` VARCHAR(255) DEFAULT NULL,
  `country` VARCHAR(80) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL UNIQUE,
  `name` VARCHAR(120) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `brand_id` INT UNSIGNED NOT NULL,
  `category_id` INT UNSIGNED NOT NULL,
  `gender` ENUM('nam','nu','unisex') NOT NULL DEFAULT 'unisex',
  `price` INT UNSIGNED NOT NULL,
  `old_price` INT UNSIGNED DEFAULT NULL,
  `badge` ENUM('hot','new','popular','sale','') DEFAULT '',
  `emoji` VARCHAR(10) DEFAULT NULL,
  `img_url` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `stock` INT UNSIGNED DEFAULT 100,
  `rating` DECIMAL(3,2) DEFAULT 0,
  `review_count` INT UNSIGNED DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_brand` (`brand_id`),
  KEY `idx_category` (`category_id`),
  CONSTRAINT `fk_products_brand` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `product_sizes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `size` INT NOT NULL,
  `stock` INT UNSIGNED DEFAULT 20,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_product_size` (`product_id`,`size`),
  KEY `idx_product_size` (`product_id`),
  CONSTRAINT `fk_product_sizes_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `phone` VARCHAR(30) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `avatar_url` VARCHAR(255) DEFAULT NULL,
  `role` ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `carts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cart_user` (`user_id`),
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cart_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cart_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `size` INT NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `added_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_cart_product_size` (`cart_id`,`product_id`,`size`),
  KEY `idx_cart_item_cart` (`cart_id`),
  KEY `idx_cart_item_product` (`product_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `status` ENUM('pending','confirmed','shipping','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `total_amount` INT UNSIGNED NOT NULL,
  `discount_amount` INT UNSIGNED DEFAULT 0,
  `shipping_fee` INT UNSIGNED DEFAULT 30000,
  `payment_method` ENUM('cod','bank_transfer','momo','zalopay') NOT NULL DEFAULT 'cod',
  `payment_status` ENUM('unpaid','paid','refunded') NOT NULL DEFAULT 'unpaid',
  `shipping_address` VARCHAR(255) NOT NULL,
  `note` TEXT DEFAULT NULL,
  `coupon_code` VARCHAR(50) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_orders_user` (`user_id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `size` INT NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `unit_price` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  KEY `idx_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reviews` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `comment` TEXT DEFAULT NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reviews_product` (`product_id`),
  KEY `idx_reviews_user` (`user_id`),
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample data for quick setup
INSERT INTO `brands` (`name`, `country`) VALUES
  ('Nike', 'USA'),
  ('Adidas', 'Germany'),
  ('Puma', 'Germany'),
  ('Converse', 'USA'),
  ('Vans', 'USA'),
  ('New Balance', 'USA'),
  ('Reebok', 'UK'),
  ('Asics', 'Japan');

INSERT INTO `categories` (`slug`, `name`, `description`) VALUES
  ('thethao', 'Giày thể thao', 'Giày dùng cho thể thao và gym'),
  ('chaybo', 'Giày chạy bộ', 'Giày chuyên dụng cho chạy bộ'),
  ('thoitrang', 'Giày thời trang', 'Giày phong cách đường phố'),
  ('nam', 'Giày nam', 'Giày dành cho nam'),
  ('nu', 'Giày nữ', 'Giày dành cho nữ');

INSERT INTO `products` (`name`, `brand_id`, `category_id`, `gender`, `price`, `old_price`, `badge`, `emoji`, `img_url`, `description`, `stock`, `rating`, `review_count`, `is_active`) VALUES
  ('Nike Air Force 1', 1, 1, 'nam', 2490000, NULL, 'hot', '👟', NULL, 'Nike Air Force 1 - giày thể thao kinh điển', 100, 4.5, 2, 1),
  ('Nike Air Max 270', 1, 1, 'nam', 3200000, NULL, 'new', '👟', NULL, 'Nike Air Max 270 với thiết kế đệm êm ái', 100, 4.5, 0, 1),
  ('Adidas Ultraboost 23', 2, 2, 'nam', 3800000, NULL, 'new', '🟡', NULL, 'Adidas Ultraboost 23 cho chạy bộ mượt mà', 100, 4.5, 0, 1),
  ('Adidas Stan Smith', 2, 3, 'nu', 1990000, 2400000, 'sale', '🟢', NULL, 'Adidas Stan Smith - giày lifestyle thời trang', 100, 4.5, 0, 1),
  ('Puma RS-X Efekt', 3, 1, 'nam', 2100000, 2600000, 'sale', '🐆', NULL, 'Puma RS-X Efekt thiết kế nổi bật', 100, 4.5, 0, 1),
  ('Converse Chuck Taylor', 4, 3, 'nu', 1490000, 1800000, 'sale', '⭐', NULL, 'Converse Chuck Taylor - cổ điển bất tử', 100, 4.5, 0, 1),
  ('Vans Old Skool', 5, 3, 'nu', 1390000, NULL, 'popular', '✔️', NULL, 'Vans Old Skool phong cách streetwear', 100, 4.5, 0, 1),
  ('New Balance 550', 6, 1, 'nu', 2800000, NULL, 'new', '🟠', NULL, 'New Balance 550 thời trang retro', 100, 4.5, 0, 1);

INSERT INTO `users` (`full_name`, `email`, `phone`, `password_hash`, `address`, `role`) VALUES
  ('Admin TIEMBANGIAY', 'admin@tiembangiay.vn', '0901000001', SHA2('admin123', 256), '1 Lê Lợi, Q1, TP.HCM', 'admin'),
  ('Nguyễn Văn An', 'an.nguyen@gmail.com', '0901234567', SHA2('123456', 256), '123 Nguyễn Huệ, Q1, TP.HCM', 'customer');

INSERT INTO `carts` (`user_id`) VALUES
  (2);

INSERT INTO `cart_items` (`cart_id`, `product_id`, `size`, `quantity`) VALUES
  (1, 1, 41, 1);

INSERT INTO `orders` (`user_id`, `total_amount`, `discount_amount`, `shipping_fee`, `payment_method`, `payment_status`, `shipping_address`, `coupon_code`) VALUES
  (2, 2490000, 0, 30000, 'cod', 'paid', '123 Nguyễn Huệ, Q1, TP.HCM', NULL);

INSERT INTO `order_items` (`order_id`, `product_id`, `size`, `quantity`, `unit_price`) VALUES
  (1, 1, 41, 1, 2490000);

INSERT INTO `reviews` (`product_id`, `user_id`, `rating`, `comment`, `is_verified`) VALUES
  (1, 2, 5, 'Giày đẹp, chất lượng tốt, giao hàng nhanh.', 1);

-- Notes:
-- 1) Sử dụng cột img_url để lưu đường dẫn ảnh sản phẩm.
-- 2) Nếu bạn nhập ảnh, hãy sửa `script.backend.js` hoặc backend API để trả về `img_url` dưới alias `img`.
-- 3) Khi dùng phpMyAdmin, chọn collation utf8mb4_unicode_ci để hỗ trợ tiếng Việt đầy đủ.
