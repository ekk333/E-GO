<template>
  <div class="promoter-management-container">
    <el-card>
      <div class="section-header">
        <span>团长管理</span>
      </div>
      <div class="redirect-info">
        <el-alert
          title="请从左侧菜单选择具体的团长管理子模块"
          type="info"
          show-icon
        />
        <div class="sub-module-list">
          <el-button type="primary" @click="$router.push('/user/promoter/overview')">团长总览</el-button>
          <el-button type="primary" @click="$router.push('/user/promoter/access')">团长准入配置</el-button>
          <el-button type="primary" @click="$router.push('/user/promoter/commission')">推广佣金规则</el-button>
          <el-button type="primary" @click="$router.push('/user/promoter/violation')">团长违规处理</el-button>
          <el-button type="primary" @click="$router.push('/user/promoter/stat')">推广数据统计</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.promoter-management-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .redirect-info {
    padding: 20px;
    text-align: center;
  }

  .sub-module-list {
    margin-top: 20px;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 15px;
  }
}
</style>