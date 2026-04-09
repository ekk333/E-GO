<template>
  <div class="product-control-container">
    <el-card>
      <div class="section-header">
        <span>商品管控</span>
      </div>
      <div class="redirect-info">
        <el-alert
          title="请从左侧菜单选择具体的商品管控子模块"
          type="info"
          show-icon
        />
        <div class="sub-module-list">
          <el-button type="primary" @click="$router.push('/product/control/contraband')">违禁品清单</el-button>
          <el-button type="primary" @click="$router.push('/product/control/violation')">违规商品</el-button>
          <el-button type="primary" @click="$router.push('/product/control/merchant')">违规商家</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.product-control-container {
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
    gap: 20px;
  }
}
</style>