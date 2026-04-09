<template>
  <div class="operation-merchant-container">
    <el-card>
      <div class="section-header">
        <span>商家经营分析</span>
      </div>
      <div class="redirect-tips">
        <el-empty description="请选择左侧子菜单查看具体分析" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 商家经营分析主页面，作为子模块的重定向页面
</script>

<style lang="scss" scoped>
.operation-merchant-container {
  .section-header {
    margin-bottom: 20px;
  }

  .redirect-tips {
    padding: 40px 0;
    text-align: center;
  }
}
</style>