# ============================================================
# E-GO 平台 MySQL 一键配置脚本
# 请以管理员身份运行此脚本！
# ============================================================

Write-Host "
╔══════════════════════════════════════════════════════════╗
║     🚀 E-GO Platform - MySQL 自动配置工具              ║
║     Version: 1.0                                          ║
╚══════════════════════════════════════════════════════════╝
" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

# 配置信息
$NEW_PASSWORD = "ego2024"
$DB_NAME = "ego_platform"
$MYSQL_PATH = "C:\Program Files\MySQL\MySQL Server 5.7"
$MYSQL_BIN = "$MYSQL_PATH\bin"
$DATA_DIR = "$MYSQL_PATH\data"

Write-Host "`n📍 第1步：停止MySQL服务..." -ForegroundColor Yellow
try {
    Stop-Service -Name "MySQL57" -Force -ErrorAction Stop
    Start-Sleep -Seconds 2
    Write-Host "   ✅ MySQL服务已停止" -ForegroundColor Green
} catch {
    Write-Host "   ⚠️  无法停止服务，请确保以管理员身份运行！" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}

Write-Host "`n📍 第2步：以安全模式启动MySQL（跳过权限验证）..." -ForegroundColor Yellow
$skipGrantTables = @"
[mysqld]
skip-grant-tables
skip-networking
"@

$myIniPath = "$DATA_DIR\my.ini"
if (Test-Path $myIniPath) {
    Copy-Item $myIniPath "$myIniPath.backup" -Force
}
$skipGrantTables | Out-File -FilePath $myIniPath -Encoding ASCII

Start-Service -Name "MySQL57"
Start-Sleep -Seconds 3
Write-Host "   ✅ MySQL已进入安全模式" -ForegroundColor Green

Write-Host "`n📍 第3步：重置root密码为 '$NEW_PASSWORD'..." -ForegroundColor Yellow
& "$MYSQL_BIN\mysql.exe" -u root -e "USE mysql; UPDATE user SET authentication_string=PASSWORD('$NEW_PASSWORD') WHERE User='root'; FLUSH PRIVILEGES;" 2>&1 | Out-Null
Write-Host "   ✅ Root密码已重置" -ForegroundColor Green

Write-Host "`n📍 第4步：正常重启MySQL服务..." -ForegroundColor Yellow
Stop-Service -Name "MySQL57" -Force
Start-Sleep -Seconds 2

if (Test-Path "$myIniPath.backup") {
    Move-Item "$myIniPath.backup" $myIniPath -Force
} else {
    Remove-Item $myIniPath -Force
}

Start-Service -Name "MySQL57"
Start-Sleep -Seconds 3
Write-Host "   ✅ MySQL已正常启动" -ForegroundColor Green

Write-Host "`n📍 第5步：测试新密码连接..." -ForegroundColor Yellow
$testResult = & "$MYSQL_BIN\mysql.exe" -u root -p${NEW_PASSWORD} -e "SELECT 'Connection Successful!' as Status, VERSION() as Version;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ 数据库连接成功！" -ForegroundColor Green
    $testResult | ForEach-Object { if ($_ -match "Status|Version") { Write-Host "   $_" -ForegroundColor White } }
} else {
    Write-Host "   ❌ 连接失败" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}

Write-Host "`n📍 第6步：创建数据库 '$DB_NAME'..." -ForegroundColor Yellow
& "$MYSQL_BIN\mysql.exe" -u root -p${NEW_PASSWORD} -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>&1 | Out-Null
Write-Host "   ✅ 数据库已创建" -ForegroundColor Green

Write-Host "`n📍 第7步：更新E-GO Server配置文件..." -ForegroundColor Yellow
$envPath = "c:\Users\Administrator\Desktop\E-GO\ego-server\.env"
if (Test-Path $envPath) {
    (Get-Content $envPath) -replace 'DB_PASSWORD=.*', "DB_PASSWORD=$NEW_PASSWORD" | Set-Content $envPath
    Write-Host "   ✅ .env配置已更新" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  未找到.env文件" -ForegroundColor Yellow
}

Write-Host "`n╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                          ║" -ForegroundColor Cyan
Write-Host "║     🎉 配置完成！                                      ║" -ForegroundColor Green
Write-Host "║                                                          ║" -ForegroundColor Cyan
Write-Host "║   ✅ MySQL root密码: $NEW_PASSWORD                         ║" -ForegroundColor White
Write-Host "║   ✅ 数据库名称: $DB_NAME                              ║" -ForegroundColor White
Write-Host "║   ✅ 服务状态: Running                                   ║" -ForegroundColor White
Write-Host "║                                                          ║" -ForegroundColor Cyan
Write-Host "║   🔗 后端API: http://localhost:3000/api/health          ║" -ForegroundColor White
Write-Host "║                                                          ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

Write-Host "`n💡 下一步操作：" -ForegroundColor Yellow
Write-Host "   1. 重启 ego-server 后端服务（如果正在运行）" -ForegroundColor White
Write-Host "   2. 访问 http://localhost:3000/api/health 测试" -ForegroundColor White
Write-Host "   3. 微信小程序可以开始对接后端了！" -ForegroundColor White
Write-Host ""

Read-Host "按回车键退出..."
