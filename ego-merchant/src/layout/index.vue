<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="aside">
      <div class="logo">
        <el-icon class="logo-icon"><Shop /></el-icon>
        <span class="logo-text">商家后台</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical"
        :collapse="isCollapse"
        :router="true"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/dashboard">
          <el-icon><HomeFilled /></el-icon>
          <template #title>首页</template>
        </el-menu-item>

        <el-sub-menu index="/store">
          <template #title>
            <el-icon><Shop /></el-icon>
            <span>店铺管理</span>
          </template>
          <el-menu-item index="/store/info">信息配置</el-menu-item>
          <el-menu-item index="/store/qualification">资质管理</el-menu-item>
          <el-menu-item index="/store/status">店铺状态</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/product">
          <template #title>
            <el-icon><Goods /></el-icon>
            <span>商品管理</span>
          </template>
          <el-menu-item index="/product/list">商品列表</el-menu-item>
          <el-menu-item index="/product/publish">发布商品</el-menu-item>
          <el-menu-item index="/product/category">商品类目</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/review/list">
          <el-icon><ChatDotRound /></el-icon>
          <template #title>评价管理</template>
        </el-menu-item>

        <el-sub-menu index="/order">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>订单管理</span>
          </template>
          <el-menu-item index="/order/list">订单列表</el-menu-item>
          <el-menu-item index="/order/verify">订单核销</el-menu-item>
          <el-menu-item index="/order/export">导出与打印</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/marketing">
          <template #title>
            <el-icon><Present /></el-icon>
            <span>营销管理</span>
          </template>
          <el-menu-item index="/marketing/group-buying/create">拼团创建</el-menu-item>
          <el-menu-item index="/marketing/group-buying/list">拼团列表</el-menu-item>
          <el-menu-item index="/marketing/group-buying/order">拼团订单</el-menu-item>
          <el-menu-item index="/marketing/flash-sale/create">秒杀创建</el-menu-item>
          <el-menu-item index="/marketing/flash-sale/list">秒杀管理</el-menu-item>
          <el-menu-item index="/marketing/coupon/create">优惠券创建</el-menu-item>
          <el-menu-item index="/marketing/coupon/distribute">优惠券发放</el-menu-item>
          <el-menu-item index="/marketing/tools">其他营销工具</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/promotion">
          <template #title>
            <el-icon><TrendCharts /></el-icon>
            <span>推广管理</span>
          </template>
          <el-menu-item index="/promotion/product">推广商品</el-menu-item>
          <el-menu-item index="/promotion/order">推广订单</el-menu-item>
          <el-menu-item index="/promotion/commission">佣金记录</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/after-sale">
          <template #title>
            <el-icon><Service /></el-icon>
            <span>售后管理</span>
          </template>
          <el-menu-item index="/after-sale/list">售后申请处理</el-menu-item>
          <el-menu-item index="/after-sale/record">售后记录与统计</el-menu-item>
          <el-menu-item index="/after-sale/settings">售后设置</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/finance">
          <template #title>
            <el-icon><Money /></el-icon>
            <span>财务中心</span>
          </template>
          <el-menu-item index="/finance/overview">资金概况</el-menu-item>
          <el-menu-item index="/finance/income">收入明细</el-menu-item>
          <el-menu-item index="/finance/withdraw">提现明细</el-menu-item>
          <el-menu-item index="/finance/report">财务报表</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/decoration">
          <template #title>
            <el-icon><Goods /></el-icon>
            <span>店铺装修</span>
          </template>
          <el-menu-item index="/decoration/home-template">首页模板</el-menu-item>
          <el-menu-item index="/decoration/banner">轮播图配置</el-menu-item>
          <el-menu-item index="/decoration/nav-bar">导航栏配置</el-menu-item>
          <el-menu-item index="/decoration/product-recommend">商品推荐</el-menu-item>
          <el-menu-item index="/decoration/custom-category">自定义分类</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="/permission">
          <template #title>
            <el-icon><Lock /></el-icon>
            <span>权限管理</span>
          </template>
          <el-menu-item index="/permission/sub-account">子账号管理</el-menu-item>
          <el-menu-item index="/permission/operation-log">操作日志</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path" :to="item.path">
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-icon><User /></el-icon>
              <span class="username">商家用户</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="settings">设置</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Shop,
  HomeFilled,
  Goods,
  ChatDotRound,
  Document,
  Present,
  TrendCharts,
  User,
  ArrowDown,
  Service,
  Money,
  Lock
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const isCollapse = ref(false)

const activeMenu = computed(() => route.path)

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title && !item.meta.hidden)
  return matched.map(item => ({
    path: item.path,
    title: item.meta.title as string
  }))
})

watch(() => route.path, () => {
  // breadcrumb update handled by computed
})

const handleCommand = (command: string) => {
  switch (command) {
    case 'logout':
      localStorage.removeItem('merchant_token')
      router.push('/login')
      break
    case 'profile':
      break
    case 'settings':
      break
  }
}
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
}

.aside {
  background-color: #304156;
  overflow-x: hidden;

  .logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background-color: #263445;

    .logo-icon {
      font-size: 24px;
      color: #fff;
    }

    .logo-text {
      font-size: 16px;
      font-weight: 600;
      color: #fff;
    }
  }

  .el-menu {
    border-right: none;
  }
}

.header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;

  .header-left {
    display: flex;
    align-items: center;
  }

  .header-right {
    display: flex;
    align-items: center;

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 0 12px;
      border-radius: 4px;

      &:hover {
        background-color: #f5f7fa;
      }

      .username {
        font-size: 14px;
        color: #303133;
      }
    }
  }
}

.main-content {
  background-color: #f5f7fa;
  padding: 16px;
}
</style>
