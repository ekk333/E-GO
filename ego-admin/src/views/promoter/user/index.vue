<template>
  <div class="promoter-user-container">
    <el-card>
      <div class="section-header">
        <span>用户管理</span>
      </div>
      <div class="redirect-tips">
        <el-empty description="请选择左侧子菜单查看具体功能" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 用户管理主页面，作为子模块的重定向页面
</script>

<style lang="scss" scoped>
.promoter-user-container {
  .section-header {
    margin-bottom: 20px;
  }

  .redirect-tips {
    padding: 40px 0;
    text-align: center;
  }
}
</style>