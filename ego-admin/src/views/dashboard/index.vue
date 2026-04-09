<template>
  <div class="dashboard">
    <div class="header">
      <h2>数据概览</h2>
      <p class="date">{{ currentDate }}</p>
    </div>

    <el-row :gutter="20" class="data-overview">
      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="data-item">
            <div class="icon-wrapper" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              <el-icon><ShoppingCart /></el-icon>
            </div>
            <div class="data-content">
              <div class="data-value">{{ dataOverview.todayOrders }}</div>
              <div class="data-label">今日订单数</div>
            </div>
          </div>
          <div class="data-footer">
            <span>较昨日 <span class="increase">+{{ dataOverview.orderGrowth }}%</span></span>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="data-item">
            <div class="icon-wrapper" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
              <el-icon><Money /></el-icon>
            </div>
            <div class="data-content">
              <div class="data-value">¥{{ dataOverview.todaySales }}</div>
              <div class="data-label">今日销售额</div>
            </div>
          </div>
          <div class="data-footer">
            <span>较昨日 <span class="increase">+{{ dataOverview.salesGrowth }}%</span></span>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="data-item">
            <div class="icon-wrapper" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
              <el-icon><User /></el-icon>
            </div>
            <div class="data-content">
              <div class="data-value">{{ dataOverview.newUsers }}</div>
              <div class="data-label">今日新增用户</div>
            </div>
          </div>
          <div class="data-footer">
            <span>较昨日 <span class="increase">+{{ dataOverview.userGrowth }}%</span></span>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="data-card">
          <div class="data-item">
            <div class="icon-wrapper" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="data-content">
              <div class="data-value">{{ dataOverview.promoterOrders }}</div>
              <div class="data-label">团长推广订单</div>
            </div>
          </div>
          <div class="data-footer">
            <span>较昨日 <span class="increase">+{{ dataOverview.promoterGrowth }}%</span></span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="section-row">
      <el-col :span="16">
        <el-card shadow="hover" class="quick-entry-card">
          <template #header>
            <div class="card-header">
              <span>快捷入口</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="6" v-for="entry in quickEntries" :key="entry.name">
              <div class="entry-item" @click="handleEntryClick(entry.path)">
                <div class="entry-icon" :style="{ background: entry.color }">
                  <el-icon><component :is="entry.icon" /></el-icon>
                </div>
                <div class="entry-name">{{ entry.name }}</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="pending-card">
          <template #header>
            <div class="card-header">
              <span>待处理事项</span>
              <el-badge :value="pendingTotal" type="danger" />
            </div>
          </template>
          <div class="pending-list">
            <div class="pending-item" v-for="item in pendingItems" :key="item.name">
              <div class="pending-info">
                <span class="pending-name">{{ item.name }}</span>
                <el-tag :type="item.type" size="small">{{ item.count }}</el-tag>
              </div>
              <el-button link type="primary" @click="handlePendingClick(item.path)">去处理</el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="section-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>订单趋势</span>
              <el-radio-group v-model="orderChartType" size="small">
                <el-radio-button label="week">近7天</el-radio-button>
                <el-radio-button label="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div class="chart-placeholder">
            <el-empty description="图表数据加载中..." />
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>销售排行</span>
              <el-button link type="primary">查看更多</el-button>
            </div>
          </template>
          <div class="ranking-list">
            <div class="ranking-item" v-for="(item, index) in salesRanking" :key="item.id">
              <div class="ranking-index" :class="{ top: index < 3 }">{{ index + 1 }}</div>
              <div class="ranking-info">
                <div class="ranking-name">{{ item.name }}</div>
                <div class="ranking-sales">销售额: ¥{{ item.sales }}</div>
              </div>
              <div class="ranking-count">{{ item.orderCount }} 单</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  ShoppingCart, 
  Money, 
  User, 
  TrendCharts,
  OfficeBuilding,
  Setting,
  Wallet,
  Message,
  Lock,
  DocumentAdd,
  ShoppingCartFull,
  ChatDotRound,
  DataLine
} from '@element-plus/icons-vue'

const router = useRouter()
const orderChartType = ref('week')

const currentDate = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const weekDay = weekDays[now.getDay()]
  return `${year}年${month}月${day}日 ${weekDay}`
})

const dataOverview = ref({
  todayOrders: 1256,
  orderGrowth: 12.5,
  todaySales: '89,650',
  salesGrowth: 8.3,
  newUsers: 328,
  userGrowth: 15.2,
  promoterOrders: 456,
  promoterGrowth: 23.6
})

const quickEntries = ref([
  { name: '商户管理', path: '/merchant/apply', icon: OfficeBuilding, color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: '配置中心', path: '/config/info', icon: Setting, color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: '支付分账', path: '/payment/channel', icon: Wallet, color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { name: '消息通知', path: '/notification/sms', icon: Message, color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { name: '系统权限', path: '/permission/account', icon: Lock, color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { name: '入驻申请', path: '/merchant/apply', icon: DocumentAdd, color: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' },
  { name: '订单管理', path: '/order/list', icon: ShoppingCartFull, color: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' },
  { name: '数据中心', path: '/data/overview', icon: DataLine, color: 'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)' }
])

const pendingItems = ref([
  { name: '待审核入驻申请', count: 12, type: 'danger', path: '/merchant/apply' },
  { name: '待处理提现申请', count: 8, type: 'warning', path: '/payment/withdrawal' },
  { name: '待处理售后订单', count: 15, type: 'info', path: '/order/aftersales' },
  { name: '待回复用户咨询', count: 23, type: 'success', path: '/notification/site' }
])

const salesRanking = ref([
  { id: 1, name: '商家A旗舰店', sales: '125,680', orderCount: 356 },
  { id: 2, name: '商家B专卖店', sales: '98,450', orderCount: 289 },
  { id: 3, name: '商家C自营店', sales: '87,230', orderCount: 245 },
  { id: 4, name: '商家D专营店', sales: '76,890', orderCount: 198 },
  { id: 5, name: '商家E旗舰店', sales: '65,120', orderCount: 167 }
])

const pendingTotal = computed(() => {
  return pendingItems.value.reduce((sum, item) => sum + item.count, 0)
})

const handleEntryClick = (path: string) => {
  router.push(path)
}

const handlePendingClick = (path: string) => {
  router.push(path)
}

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style lang="scss" scoped>
.dashboard {
  padding: 20px;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
      font-size: 24px;
      color: #303133;
    }

    .date {
      margin: 0;
      font-size: 14px;
      color: #909399;
    }
  }

  .data-overview {
    margin-bottom: 20px;

    .data-card {
      .data-item {
        display: flex;
        align-items: center;

        .icon-wrapper {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;

          .el-icon {
            font-size: 28px;
            color: white;
          }
        }

        .data-content {
          flex: 1;

          .data-value {
            font-size: 28px;
            font-weight: bold;
            color: #303133;
            line-height: 1.2;
          }

          .data-label {
            font-size: 14px;
            color: #909399;
            margin-top: 4px;
          }
        }
      }

      .data-footer {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid #f0f0f0;
        font-size: 12px;
        color: #909399;

        .increase {
          color: #67c23a;
          font-weight: bold;
        }
      }
    }
  }

  .section-row {
    margin-bottom: 20px;
  }

  .quick-entry-card {
    .entry-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
      }

      .entry-icon {
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 12px;

        .el-icon {
          font-size: 28px;
          color: white;
        }
      }

      .entry-name {
        font-size: 14px;
        color: #606266;
      }
    }
  }

  .pending-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .pending-list {
      .pending-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .pending-info {
          display: flex;
          align-items: center;

          .pending-name {
            margin-right: 10px;
            color: #606266;
          }
        }
      }
    }
  }

  .chart-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .chart-placeholder {
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ranking-list {
      .ranking-item {
        display: flex;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .ranking-index {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: #909399;
          margin-right: 12px;

          &.top {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
        }

        .ranking-info {
          flex: 1;

          .ranking-name {
            font-size: 14px;
            color: #303133;
            margin-bottom: 4px;
          }

          .ranking-sales {
            font-size: 12px;
            color: #909399;
          }
        }

        .ranking-count {
          font-size: 14px;
          color: #606266;
          font-weight: bold;
        }
      }
    }
  }
}
</style>
