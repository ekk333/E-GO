-- 重置 MySQL root 密码为 yike.333
ALTER USER 'root'@'localhost' IDENTIFIED BY 'yike.333';
FLUSH PRIVILEGES;
