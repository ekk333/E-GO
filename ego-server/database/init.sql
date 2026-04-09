CREATE DATABASE IF NOT EXISTS ego_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ego_platform;

CREATE TABLE IF NOT EXISTS `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `avatar` varchar(500) DEFAULT NULL,
  `role` enum('SUPER_ADMIN','MERCHANT_ADMIN','MERCHANT_STAFF','PROMOTER') NOT NULL DEFAULT 'MERCHANT_STAFF',
  `status` enum('ACTIVE','INACTIVE','BANNED','PENDING') NOT NULL DEFAULT 'ACTIVE',
  `tenant_id` int unsigned DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_role` (`role`),
  KEY `idx_tenant_id` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `merchants` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `contact_name` varchar(50) NOT NULL,
  `contact_phone` varchar(20) NOT NULL,
  `email` varchar(100) NOT NULL,
  `business_license` varchar(500) DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','SUSPENDED') NOT NULL DEFAULT 'PENDING',
  `package_id` int unsigned DEFAULT NULL,
  `commission_rate` decimal(5,2) NOT NULL DEFAULT '0.00',
  `balance` decimal(12,2) NOT NULL DEFAULT '0.00',
  `frozen_balance` decimal(12,2) NOT NULL DEFAULT '0.00',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `roles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `code` varchar(50) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  `permissions` json NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `permissions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(100) NOT NULL,
  `module` varchar(50) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `merchant_id` int unsigned NOT NULL,
  `name` varchar(200) NOT NULL,
  `description` text NOT NULL,
  `category_id` int unsigned NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `original_price` decimal(10,2) DEFAULT NULL,
  `stock` int unsigned NOT NULL DEFAULT '0',
  `images` json NOT NULL,
  `status` enum('DRAFT','PENDING_REVIEW','APPROVED','REJECTED','OFFLINE') NOT NULL DEFAULT 'DRAFT',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `view_count` int unsigned NOT NULL DEFAULT '0',
  `sale_count` int unsigned NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_status` (`status`),
  KEY `idx_is_featured` (`is_featured`),
  CONSTRAINT `fk_products_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `order_no` varchar(50) NOT NULL,
  `user_id` int unsigned NOT NULL,
  `merchant_id` int unsigned NOT NULL,
  `product_id` int unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `status` enum('PENDING_PAYMENT','PAID','SHIPPED','DELIVERED','COMPLETED','CANCELLED','REFUNDING','REFUNDED') NOT NULL DEFAULT 'PENDING_PAYMENT',
  `payment_method` varchar(50) DEFAULT NULL,
  `payment_at` datetime DEFAULT NULL,
  `shipping_address` text NOT NULL,
  `remark` varchar(500) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orders_merchant_id_foreign` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `promoters` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `merchant_id` int unsigned DEFAULT NULL,
  `level` int unsigned NOT NULL DEFAULT '1',
  `total_commission` decimal(12,2) NOT NULL DEFAULT '0.00',
  `withdrawn_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `pending_commission` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('ACTIVE','INACTIVE','FROZEN') NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `promoters_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` (`name`, `code`, `permissions`) VALUES
('超级管理员', 'SUPER_ADMIN', '["*"]'),
('商家管理员', 'MERCHANT_ADMIN', '["product:read","product:write","order:read","order:write","finance:read"]'),
('商家员工', 'MERCHANT_STAFF', '["product:read","order:read"]'),
('推广员', 'PROMOTER', '["commission:read","order:read"]');

INSERT INTO `permissions` (`name`, `code`, `module`, `description`) VALUES
('用户管理-查看', 'user:read', 'user', '查看用户列表和详情'),
('用户管理-创建', 'user:create', 'user', '创建新用户'),
('用户管理-编辑', 'user:update', 'user', '编辑用户信息'),
('用户管理-删除', 'user:delete', 'user', '删除用户'),
('商家管理-查看', 'merchant:read', 'merchant', '查看商家列表和详情'),
('商家管理-创建', 'merchant:create', 'merchant', '创建新商家'),
('商家管理-审核', 'merchant:audit', 'merchant', '审核商家申请'),
('产品管理-查看', 'product:read', 'product', '查看产品列表和详情'),
('产品管理-创建', 'product:create', 'product', '创建新产品'),
('产品管理-编辑', 'product:update', 'product', '编辑产品信息'),
('产品管理-删除', 'product:delete', 'product', '删除产品'),
('产品管理-审核', 'product:audit', 'product', '审核产品'),
('订单管理-查看', 'order:read', 'order', '查看订单列表和详情'),
('订单管理-处理', 'order:handle', 'order', '处理订单状态'),
('推广员管理-查看', 'promoter:read', 'promoter', '查看推广员列表和详情'),
('推广员管理-管理', 'promoter:manage', 'promoter', '管理推广员状态'),
('财务管理-查看', 'finance:read', 'finance', '查看财务数据'),
('财务管理-操作', 'finance:write', 'finance', '财务操作权限'),
('系统配置-查看', 'system:read', 'system', '查看系统配置'),
('系统配置-编辑', 'system:write', 'system', '编辑系统配置');