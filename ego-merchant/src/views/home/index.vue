<template>
  <div class="home-container">
    <el-card class="info-card">
      <template #header>
        <span>店铺信息</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="店铺名称">易购社区小店 精选商城</el-descriptions-item>
        <el-descriptions-item label="店铺状态">
          <el-tag type="success">营业中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">400-888-9999</el-descriptions-item>
        <el-descriptions-item label="营业时间">09:00 - 22:00</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="stats-card">
      <template #header>
        <span>数据概览</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">156</div>
            <div class="stat-label">今日订单</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">¥25,896</div>
            <div class="stat-label">今日销售额</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">1,234</div>
            <div class="stat-label">今日访客</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-value">568</div>
            <div class="stat-label">商品总数</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.home-container {
  padding: 20px;
}

.info-card,
.stats-card {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;

  .stat-value {
    font-size: 28px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
  }

  .stat-label {
    font-size: 14px;
    color: #909399;
  }
}
</style>
