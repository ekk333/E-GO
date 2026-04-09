<template>
  <div class="layout">
    <el-container>
      <el-aside :width="isCollapse ? '64px' : '220px'">
        <div class="logo">
          <img src="@/assets/logo.svg" alt="logo" />
          <span v-show="!isCollapse">易购社区小店</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :unique-opened="true"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
          router
        >
          <template v-for="route in routes" :key="route.path">
            <template v-if="!route.meta?.hidden">
              <el-sub-menu v-if="route.children && route.children.length > 1" :index="route.path">
                <template #title>
                  <el-icon><component :is="route.meta?.icon" /></el-icon>
                  <span>{{ route.meta?.title }}</span>
                </template>
                <template v-for="child in route.children" :key="child.path">
                  <el-sub-menu v-if="child.children && child.children.length > 0" :index="route.path + '/' + child.path">
                    <template #title>
                      <el-icon><component :is="child.meta?.icon" /></el-icon>
                      <span>{{ child.meta?.title }}</span>
                    </template>
                    <template v-for="grandchild in child.children" :key="grandchild.path">
                      <el-menu-item
                        :index="route.path + '/' + child.path + '/' + grandchild.path"
                      >
                        <el-icon><component :is="grandchild.meta?.icon" /></el-icon>
                        <span>{{ grandchild.meta?.title }}</span>
                      </el-menu-item>
                    </template>
                  </el-sub-menu>
                  <el-menu-item v-else :index="route.path + '/' + child.path">
                    <el-icon><component :is="child.meta?.icon" /></el-icon>
                    <span>{{ child.meta?.title }}</span>
                  </el-menu-item>
                </template>
              </el-sub-menu>
              <el-menu-item v-else :index="route.redirect || route.path">
                <el-icon><component :is="route.children?.[0]?.meta?.icon || route.meta?.icon" /></el-icon>
                <span>{{ route.children?.[0]?.meta?.title || route.meta?.title }}</span>
              </el-menu-item>
            </template>
          </template>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header>
          <div class="header-left">
            <el-icon class="collapse-btn" @click="toggleCollapse">
              <component :is="isCollapse ? 'Expand' : 'Fold'" />
            </el-icon>
            <el-breadcrumb separator="/">
              <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
                {{ item.meta?.title }}
              </el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <el-dropdown>
              <span class="user-info">
                <el-avatar :size="32" src="" />
                <span class="username">{{ userInfo.username }}</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人中心</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        <el-main>
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Fold, Expand, HomeFilled, Setting, User, UserFilled, Menu, OfficeBuilding, Goods, List, Files, DocumentChecked, Document, RefreshLeft, Wallet, Money, Coin, DocumentAdd, Shop, DataLine, Ranking, Position, PieChart, LineChart, DataAnalysis, DataBoard, TrendCharts } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const isCollapse = ref(false)
const userInfo = ref({
  username: '管理员'
})

const routes = computed(() => {
  return router.options.routes.filter(r => !r.meta?.hidden)
})

const activeMenu = computed(() => {
  return route.path
})

const breadcrumbs = computed(() => {
  return route.matched.filter(r => r.meta?.title)
})

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

const handleLogout = () => {
  localStorage.removeItem('token')
  router.push('/login')
}
</script>

<style lang="scss" scoped>
.layout {
  width: 100%;
  height: 100vh;
  
  .el-container {
    height: 100%;
  }
  
  .el-aside {
    background-color: #304156;
    transition: width 0.3s;
    
    .logo {
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 20px;
      font-weight: bold;
      
      img {
        width: 32px;
        height: 32px;
      }
      
      span {
        margin-left: 10px;
      }
    }
    
    .el-menu {
      border-right: none;
    }
  }
  
  .el-header {
    background-color: #fff;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    
    .header-left {
      display: flex;
      align-items: center;
      
      .collapse-btn {
        font-size: 20px;
        cursor: pointer;
        margin-right: 15px;
      }
    }
    
    .header-right {
      .user-info {
        display: flex;
        align-items: center;
        cursor: pointer;
        
        .username {
          margin-left: 8px;
        }
      }
    }
  }
  
  .el-main {
    background-color: #f0f2f5;
    padding: 20px;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
