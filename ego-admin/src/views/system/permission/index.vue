<template>
  <div class="system-permission-container">
    <el-card>
      <div class="section-header">
        <span>系统权限</span>
      </div>
      <div class="redirect-tips">
        <el-empty description="请选择左侧子菜单查看具体功能" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 系统权限主页面，作为子模块的重定向页面
</script>

<style lang="scss" scoped>
.system-permission-container {
  .section-header {
    margin-bottom: 20px;
  }

  .redirect-tips {
    padding: 40px 0;
    text-align: center;
  }
}
</style>