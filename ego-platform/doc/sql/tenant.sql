-- 商家入驻申请表
CREATE TABLE IF NOT EXISTS `t_merchant_apply` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `merchant_name` varchar(100) NOT NULL COMMENT '商家名称',
  `contact_name` varchar(50) NOT NULL COMMENT '联系人',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `address` varchar(255) DEFAULT NULL COMMENT '经营地址',
  `materials` text COMMENT '资质材料 (JSON 数组)',
  `status` tinyint(4) DEFAULT '0' COMMENT '审核状态 0-待审核 1-已通过 2-已驳回',
  `reject_reason` varchar(500) DEFAULT NULL COMMENT '驳回原因',
  `frozen` tinyint(1) DEFAULT '0' COMMENT '是否冻结 0-否 1-是',
  `apply_time` datetime DEFAULT NULL COMMENT '入驻时间',
  `audit_time` datetime DEFAULT NULL COMMENT '审核时间',
  `audit_user_id` bigint(20) DEFAULT NULL COMMENT '审核人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商家入驻申请表';

-- 租户套餐表
CREATE TABLE IF NOT EXISTS `t_tenant_package` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `name` varchar(50) NOT NULL COMMENT '套餐名称',
  `price` decimal(10,2) DEFAULT '0.00' COMMENT '价格 (元/月)',
  `duration` int(11) DEFAULT '1' COMMENT '时长上限 (月)',
  `product_limit` int(11) DEFAULT '50' COMMENT '商品数量上限',
  `promoter_limit` int(11) DEFAULT '10' COMMENT '团长数量上限',
  `order_limit` decimal(10,2) DEFAULT '100.00' COMMENT '订单额度 (万)',
  `features` varchar(500) DEFAULT NULL COMMENT '功能权限 (JSON 数组)',
  `status` tinyint(4) DEFAULT '1' COMMENT '状态 0-下架 1-上架',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户套餐表';

-- 入驻配置表
CREATE TABLE IF NOT EXISTS `t_merchant_config` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `config_key` varchar(50) NOT NULL COMMENT '配置键',
  `config_value` text COMMENT '配置值',
  `config_type` varchar(20) NOT NULL COMMENT '配置类型 field-字段 material-材料 channel-通道',
  `description` varchar(200) DEFAULT NULL COMMENT '描述',
  `required` tinyint(1) DEFAULT '0' COMMENT '是否必填 0-否 1-是',
  `sort` int(11) DEFAULT '0' COMMENT '排序',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_type` (`config_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='入驻配置表';

-- 租户信息表
CREATE TABLE IF NOT EXISTS `t_tenant` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `tenant_id` varchar(50) NOT NULL COMMENT '租户 ID',
  `merchant_name` varchar(100) NOT NULL COMMENT '商家名称',
  `account` varchar(50) NOT NULL COMMENT '商家账号',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `contact_name` varchar(50) DEFAULT NULL COMMENT '联系人',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `address` varchar(255) DEFAULT NULL COMMENT '经营地址',
  `package_id` bigint(20) DEFAULT NULL COMMENT '套餐 ID',
  `package_name` varchar(50) DEFAULT NULL COMMENT '套餐名称',
  `expire_date` datetime DEFAULT NULL COMMENT '到期时间',
  `status` tinyint(4) DEFAULT '1' COMMENT '状态 0-冻结 1-正常',
  `auto_renewal` tinyint(1) DEFAULT '0' COMMENT '自动续费 0-否 1-是',
  `product_limit` int(11) DEFAULT '50' COMMENT '商品数量配额',
  `promoter_limit` int(11) DEFAULT '10' COMMENT '团长数量配额',
  `order_limit` decimal(10,2) DEFAULT '100.00' COMMENT '订单额度配额 (万)',
  `marketing_enabled` tinyint(1) DEFAULT '0' COMMENT '营销工具 0-关闭 1-开启',
  `promotion_enabled` tinyint(1) DEFAULT '0' COMMENT '全民团长 0-关闭 1-开启',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tenant_id` (`tenant_id`),
  UNIQUE KEY `uk_account` (`account`),
  KEY `idx_package` (`package_id`),
  KEY `idx_expire` (`expire_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户信息表';

-- 租户数据备份表
CREATE TABLE IF NOT EXISTS `t_tenant_backup` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `tenant_id` varchar(50) NOT NULL COMMENT '租户 ID',
  `tenant_name` varchar(100) NOT NULL COMMENT '租户名称',
  `backup_type` varchar(20) NOT NULL COMMENT '备份类型 auto-自动 manual-手动',
  `backup_time` datetime NOT NULL COMMENT '备份时间',
  `data_size` varchar(50) DEFAULT NULL COMMENT '数据大小',
  `backup_path` varchar(500) DEFAULT NULL COMMENT '备份路径',
  `status` varchar(20) DEFAULT 'success' COMMENT '状态 success-成功 failed-失败',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_tenant` (`tenant_id`),
  KEY `idx_backup_time` (`backup_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户数据备份表';

-- 租户数据统计表
CREATE TABLE IF NOT EXISTS `t_tenant_statistics` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `tenant_id` varchar(50) NOT NULL COMMENT '租户 ID',
  `tenant_name` varchar(100) NOT NULL COMMENT '租户名称',
  `data_size` bigint(20) DEFAULT '0' COMMENT '存储量 (KB)',
  `api_calls` bigint(20) DEFAULT '0' COMMENT '接口调用次数',
  `resource_usage` decimal(5,2) DEFAULT '0.00' COMMENT '资源占用 (%)',
  `promoter_count` int(11) DEFAULT '0' COMMENT '团长数量',
  `promotion_data` bigint(20) DEFAULT '0' COMMENT '推广数据量',
  `stat_date` date NOT NULL COMMENT '统计日期',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tenant_date` (`tenant_id`, `stat_date`),
  KEY `idx_stat_date` (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户数据统计表';

-- 商家登录日志表
CREATE TABLE IF NOT EXISTS `t_merchant_login_log` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `tenant_id` varchar(50) NOT NULL COMMENT '租户 ID',
  `merchant_name` varchar(100) NOT NULL COMMENT '商家名称',
  `login_time` datetime NOT NULL COMMENT '登录时间',
  `login_ip` varchar(50) DEFAULT NULL COMMENT '登录 IP',
  `login_address` varchar(200) DEFAULT NULL COMMENT '登录地点',
  `device` varchar(100) DEFAULT NULL COMMENT '登录设备',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_tenant` (`tenant_id`),
  KEY `idx_login_time` (`login_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商家登录日志表';

-- 初始化套餐数据
INSERT INTO `t_tenant_package` (`name`, `price`, `duration`, `product_limit`, `promoter_limit`, `order_limit`, `features`, `status`) VALUES
('免费版', 0.00, 1, 50, 10, 100.00, '["商品管理","订单管理"]', 1),
('基础版', 299.00, 12, 200, 50, 500.00, '["商品管理","订单管理","团长管理","营销工具"]', 1),
('高级版', 599.00, 12, 1000, 200, 2000.00, '["商品管理","订单管理","团长管理","营销工具","数据分析","全民团长"]', 1);

-- 初始化入驻配置数据
INSERT INTO `t_merchant_config` (`config_key`, `config_value`, `config_type`, `description`, `required`, `sort`) VALUES
('merchant_name', '', 'field', '商家名称', 1, 1),
('contact_name', '', 'field', '联系人', 1, 2),
('phone', '', 'field', '手机号', 1, 3),
('address', '', 'field', '经营地址', 1, 4),
('business_license', '', 'material', '营业执照', 1, 1),
('id_card', '', 'material', '法人身份证', 1, 2),
('food_license', '', 'material', '食品经营许可证', 0, 3),
('channel_enabled', 'true', 'channel', '自主入驻通道开启', 0, 1),
('channel_notice', '欢迎入驻 E-GO 平台，请确保提供的资料真实有效...', 'channel', '入驻须知', 0, 2),
('channel_auto_audit', 'false', 'channel', '自动审核开启', 0, 3);
