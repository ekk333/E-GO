<template>
  <div class="dashboard-container">
    <el-tabs v-model="activeTab" class="dashboard-tabs">
      <el-tab-pane label="经营概况" name="overview">
        <el-row :gutter="20" class="stat-row">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon order">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">今日订单量</div>
                <div class="stat-value">{{ stats.todayOrders }}</div>
                <div class="stat-change up">↑ 12.5%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon sales">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">今日成交额</div>
                <div class="stat-value">¥{{ stats.todaySales.toLocaleString() }}</div>
                <div class="stat-change up">↑ 8.3%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon price">
                <el-icon><PriceTag /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">客单价</div>
                <div class="stat-value">¥{{ stats.customerPrice }}</div>
                <div class="stat-change down">↓ 2.1%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon visitor">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">今日访客数</div>
                <div class="stat-value">{{ stats.todayVisitors }}</div>
                <div class="stat-change up">↑ 15.7%</div>
              </div>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="stat-row">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon convert">
                <el-icon><DataLine /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">转化率</div>
                <div class="stat-value">{{ stats.conversionRate }}%</div>
                <div class="stat-change up">↑ 1.2%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon repurchase">
                <el-icon><Refresh /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">复购率</div>
                <div class="stat-value">{{ stats.repurchaseRate }}%</div>
                <div class="stat-change up">↑ 0.8%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon promotion">
                <el-icon><Goods /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">团长推广订单</div>
                <div class="stat-value">{{ stats.promotionOrders }}</div>
                <div class="stat-change up">↑ 25.3%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon promotion-sales">
                <el-icon><Sell /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">推广成交额</div>
                <div class="stat-value">¥{{ stats.promotionSales.toLocaleString() }}</div>
                <div class="stat-change up">↑ 18.6%</div>
              </div>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="chart-row">
          <el-col :span="16">
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>趋势分析</span>
                  <el-radio-group v-model="trendPeriod" size="small">
                    <el-radio-button value="7">近7天</el-radio-button>
                    <el-radio-button value="30">近30天</el-radio-button>
                  </el-radio-group>
                </div>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <el-icon><TrendCharts /></el-icon>
                  <span>{{ trendPeriod === '7' ? '近7天' : '近30天' }}趋势图表</span>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="chart-card">
              <template #header>
                <span>订单来源分布</span>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder small">
                  <el-icon><PieChart /></el-icon>
                  <span>来源分布</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="table-row">
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>待处理事务</span>
                </div>
              </template>
              <div class="quick-actions">
                <div class="action-item" @click="handleAction('pendingDelivery')">
                  <el-badge :value="pendingTasks.pendingDelivery" :max="99">
                    <div class="action-box">
                      <el-icon><Box /></el-icon>
                      <span>待发货</span>
                    </div>
                  </el-badge>
                </div>
                <div class="action-item" @click="handleAction('pendingRefund')">
                  <el-badge :value="pendingTasks.pendingRefund" :max="99">
                    <div class="action-box">
                      <el-icon><Wallet /></el-icon>
                      <span>待处理退款</span>
                    </div>
                  </el-badge>
                </div>
                <div class="action-item" @click="handleAction('pendingReview')">
                  <el-badge :value="pendingTasks.pendingReview" :max="99">
                    <div class="action-box">
                      <el-icon><ChatLineSquare /></el-icon>
                      <span>待审核评价</span>
                    </div>
                  </el-badge>
                </div>
                <div class="action-item" @click="handleAction('pendingWithdraw')">
                  <el-badge :value="pendingTasks.pendingWithdraw" :max="99">
                    <div class="action-box">
                      <el-icon><Money /></el-icon>
                      <span>待处理提现</span>
                    </div>
                  </el-badge>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <span>最新订单</span>
              </template>
              <el-table :data="latestOrders" border stripe size="small">
                <el-table-column prop="orderNo" label="订单号" width="140" />
                <el-table-column prop="productName" label="商品" min-width="120" show-overflow-tooltip />
                <el-table-column prop="amount" label="金额" width="80" align="center">
                  <template #default="{ row }">
                    <span class="amount">¥{{ row.amount }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="80" align="center">
                  <template #default="{ row }">
                    <el-tag size="small" :type="row.statusType">{{ row.status }}</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="商品分析" name="product">
        <el-row :gutter="20" class="stat-row">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon order">
                <el-icon><ShoppingCart /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">今日销量</div>
                <div class="stat-value">{{ productStats.todaySales }}</div>
                <div class="stat-change up">↑ {{ productStats.salesChange }}%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon visitor">
                <el-icon><View /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">商品访客数</div>
                <div class="stat-value">{{ productStats.visitors }}</div>
                <div class="stat-change up">↑ {{ productStats.visitorChange }}%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon convert">
                <el-icon><Aim /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">加购率</div>
                <div class="stat-value">{{ productStats.cartRate }}%</div>
                <div class="stat-change down">↓ {{ productStats.cartChange }}%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon repurchase">
                <el-icon><Shop /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">转化率</div>
                <div class="stat-value">{{ productStats.conversionRate }}%</div>
                <div class="stat-change up">↑ {{ productStats.convChange }}%</div>
              </div>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="table-row">
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>商品销量排名</span>
                  <el-radio-group v-model="salesRankType" size="small">
                    <el-radio-button value="all">全部</el-radio-button>
                    <el-radio-button value="promotion">推广</el-radio-button>
                  </el-radio-group>
                </div>
              </template>
              <el-table :data="productSalesRank" border stripe size="small">
                <el-table-column prop="rank" label="排名" width="60" align="center">
                  <template #default="{ row }">
                    <span :class="['rank', { top: row.rank <= 3 }]">{{ row.rank }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="商品名称" min-width="160" show-overflow-tooltip />
                <el-table-column prop="sales" label="销量" width="80" align="center" />
                <el-table-column prop="amount" label="销售额" width="90" align="center">
                  <template #default="{ row }">
                    <span class="amount">¥{{ row.amount.toLocaleString() }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>商品收藏统计</span>
                </div>
              </template>
              <el-table :data="productFavorites" border stripe size="small">
                <el-table-column prop="rank" label="排名" width="60" align="center">
                  <template #default="{ row }">
                    <span :class="['rank', { top: row.rank <= 3 }]">{{ row.rank }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="商品名称" min-width="160" show-overflow-tooltip />
                <el-table-column prop="favorites" label="收藏数" width="80" align="center" />
                <el-table-column prop="cartRate" label="加购率" width="80" align="center" />
              </el-table>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="table-row">
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>热销商品</span>
                  <el-tag type="success" size="small">TOP 5</el-tag>
                </div>
              </template>
              <el-table :data="hotProducts" border stripe size="small">
                <el-table-column prop="rank" label="排名" width="60" align="center">
                  <template #default="{ row }">
                    <span :class="['rank', { top: row.rank <= 3 }]">{{ row.rank }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="商品名称" min-width="140" show-overflow-tooltip />
                <el-table-column prop="sales" label="销量" width="80" align="center" />
                <el-table-column prop="isPromotion" label="推广" width="60" align="center">
                  <template #default="{ row }">
                    <el-tag v-if="row.isPromotion" type="warning" size="small">是</el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>滞销商品</span>
                  <el-tag type="danger" size="small">需关注</el-tag>
                </div>
              </template>
              <el-table :data="slowProducts" border stripe size="small">
                <el-table-column prop="rank" label="排名" width="60" align="center" />
                <el-table-column prop="name" label="商品名称" min-width="140" show-overflow-tooltip />
                <el-table-column prop="sales" label="近30天销量" width="90" align="center" />
                <el-table-column prop="stock" label="库存" width="70" align="center" />
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="用户分析" name="user">
        <el-row :gutter="20" class="stat-row">
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon user">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">今日新增用户</div>
                <div class="stat-value">{{ userStats.newUsers }}</div>
                <div class="stat-change up">↑ {{ userStats.newUserChange }}%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon active">
                <el-icon><UserFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">活跃用户</div>
                <div class="stat-value">{{ userStats.activeUsers }}</div>
                <div class="stat-change up">↑ {{ userStats.activeChange }}%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon retention">
                <el-icon><DataLine /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">次日留存率</div>
                <div class="stat-value">{{ userStats.retentionRate }}%</div>
                <div class="stat-change up">↑ {{ userStats.retentionChange }}%</div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="stat-icon total">
                <el-icon><Avatar /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-label">总用户数</div>
                <div class="stat-value">{{ userStats.totalUsers.toLocaleString() }}</div>
              </div>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="chart-row">
          <el-col :span="12">
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>新老用户占比</span>
                </div>
              </template>
              <div class="user-distribution">
                <div class="distribution-item">
                  <div class="distribution-circle new">
                    <span class="percent">{{ userStats.newUserPercent }}%</span>
                  </div>
                  <div class="distribution-label">
                    <span class="dot new"></span>
                    新用户
                  </div>
                </div>
                <div class="distribution-item">
                  <div class="distribution-circle old">
                    <span class="percent">{{ userStats.oldUserPercent }}%</span>
                  </div>
                  <div class="distribution-label">
                    <span class="dot old"></span>
                    老用户
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card class="chart-card">
              <template #header>
                <div class="card-header">
                  <span>用户消费频次分布</span>
                </div>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder small">
                  <el-icon><Histogram /></el-icon>
                  <span>消费频次分布</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" class="table-row">
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>用户消费金额分布</span>
                </div>
              </template>
              <el-table :data="consumptionDist" border stripe size="small">
                <el-table-column prop="level" label="消费等级" width="120" />
                <el-table-column prop="count" label="用户数" width="100" align="center" />
                <el-table-column prop="percent" label="占比" width="80" align="center" />
                <el-table-column prop="avgAmount" label="平均消费" width="100" align="center">
                  <template #default="{ row }">
                    <span class="amount">¥{{ row.avgAmount }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card class="table-card">
              <template #header>
                <div class="card-header">
                  <span>用户增长趋势</span>
                  <el-radio-group v-model="userPeriod" size="small">
                    <el-radio-button value="7">近7天</el-radio-button>
                    <el-radio-button value="30">近30天</el-radio-button>
                  </el-radio-group>
                </div>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder small">
                  <el-icon><TrendCharts /></el-icon>
                  <span>用户增长趋势</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  Document, Money, User, Goods, TrendCharts, PieChart,
  PriceTag, DataLine, Refresh, Sell, Box, Wallet,
  ChatLineSquare, ShoppingCart, View, Aim, Shop,
  UserFilled, Avatar, Histogram
} from '@element-plus/icons-vue'

const router = useRouter()
const activeTab = ref('overview')
const trendPeriod = ref('7')
const salesRankType = ref('all')
const userPeriod = ref('7')

const stats = reactive({
  todayOrders: 156,
  todaySales: 25896.50,
  customerPrice: 166.00,
  todayVisitors: 1234,
  conversionRate: 12.6,
  repurchaseRate: 28.5,
  promotionOrders: 45,
  promotionSales: 8920.00
})

const pendingTasks = reactive({
  pendingDelivery: 12,
  pendingRefund: 3,
  pendingReview: 8,
  pendingWithdraw: 2
})

const latestOrders = ref([
  { orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', amount: 68.00, status: '待发货', statusType: 'warning' },
  { orderNo: 'DD202401150002', productName: '内蒙古风干牛肉干', amount: 128.00, status: '已完成', statusType: 'success' },
  { orderNo: 'DD202401150003', productName: '云南高原蓝莓', amount: 88.00, status: '待付款', statusType: 'info' },
  { orderNo: 'DD202401140001', productName: '阳澄湖大闸蟹', amount: 388.00, status: '已完成', statusType: 'success' },
  { orderNo: 'DD202401140002', productName: '东北五常大米', amount: 88.00, status: '已取消', statusType: 'danger' }
])

const productStats = reactive({
  todaySales: 892,
  salesChange: 15.3,
  visitors: 3562,
  visitorChange: 22.1,
  cartRate: 8.5,
  cartChange: 1.2,
  conversionRate: 6.2,
  convChange: 0.8
})

const productSalesRank = ref([
  { rank: 1, name: '新疆阿克苏冰糖心苹果 5斤装', sales: 256, amount: 17408 },
  { rank: 2, name: '内蒙古风干牛肉干500g', sales: 189, amount: 24192 },
  { rank: 3, name: '云南高原蓝莓125g*4盒', sales: 156, amount: 13728 },
  { rank: 4, name: '阳澄湖大闸蟹礼券8只装', sales: 98, amount: 38024 },
  { rank: 5, name: '东北五常大米5kg', sales: 87, amount: 7656 }
])

const productFavorites = ref([
  { rank: 1, name: '阳澄湖大闸蟹礼券8只装', favorites: 1256, cartRate: '15.2%' },
  { rank: 2, name: '新疆阿克苏冰糖心苹果', favorites: 986, cartRate: '12.8%' },
  { rank: 3, name: '内蒙古风干牛肉干', favorites: 856, cartRate: '10.5%' },
  { rank: 4, name: '云南高原蓝莓', favorites: 654, cartRate: '8.9%' },
  { rank: 5, name: '东北五常大米', favorites: 432, cartRate: '6.2%' }
])

const hotProducts = ref([
  { rank: 1, name: '新疆阿克苏冰糖心苹果', sales: 1256, isPromotion: true },
  { rank: 2, name: '内蒙古风干牛肉干', sales: 986, isPromotion: true },
  { rank: 3, name: '云南高原蓝莓', sales: 756, isPromotion: false },
  { rank: 4, name: '阳澄湖大闸蟹', sales: 498, isPromotion: true },
  { rank: 5, name: '东北五常大米', sales: 387, isPromotion: false }
])

const slowProducts = ref([
  { rank: 1, name: '有机枸杞500g', sales: 5, stock: 256 },
  { rank: 2, name: '贵州茅台镇酱香酒', sales: 8, stock: 128 },
  { rank: 3, name: '长白山人参礼盒', sales: 12, stock: 89 }
])

const userStats = reactive({
  newUsers: 156,
  newUserChange: 12.5,
  activeUsers: 2896,
  activeChange: 8.3,
  retentionRate: 45.2,
  retentionChange: 2.1,
  totalUsers: 25680,
  newUserPercent: 38,
  oldUserPercent: 62
})

const consumptionDist = ref([
  { level: '0-50元', count: 4562, percent: '28.5%', avgAmount: 32.5 },
  { level: '50-100元', count: 6234, percent: '38.9%', avgAmount: 72.3 },
  { level: '100-300元', count: 4521, percent: '28.2%', avgAmount: 186.5 },
  { level: '300元以上', count: 892, percent: '4.4%', avgAmount: 456.8 }
])

const handleAction = (type: string) => {
  const routes: Record<string, string> = {
    pendingDelivery: '/order/list?status=pending',
    pendingRefund: '/after-sale/list?type=refund',
    pendingReview: '/review/list?status=pending',
    pendingWithdraw: '/finance/overview?tab=withdraw'
  }
  router.push(routes[type] || '/')
}
</script>

<style scoped lang="scss">
.dashboard-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.dashboard-tabs {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
}

.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  }

  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    color: #fff;

    &.order { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    &.sales { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    &.price { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    &.visitor { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
    &.convert { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
    &.repurchase { background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%); }
    &.promotion { background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%); }
    &.promotion-sales { background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); }
    &.active { background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%); }
    &.retention { background: linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%); }
    &.total { background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%); }
  }

  .stat-info {
    .stat-label {
      font-size: 13px;
      color: #909399;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 22px;
      font-weight: 600;
      color: #303133;
    }

    .stat-change {
      font-size: 12px;
      margin-top: 2px;

      &.up { color: #67c23a; }
      &.down { color: #f56c6c; }
    }
  }
}

.chart-row {
  margin-bottom: 20px;
}

.chart-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chart-container {
    height: 260px;
  }

  .chart-placeholder {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 42px;
    gap: 16px;

    span {
      font-size: 14px;
    }

    &.small {
      font-size: 32px;
    }
  }
}

.table-row {
  margin-bottom: 20px;
}

.table-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .rank {
    display: inline-block;
    width: 22px;
    height: 22px;
    line-height: 22px;
    text-align: center;
    border-radius: 4px;
    background: #f0f2f5;
    color: #606266;
    font-size: 12px;

    &.top {
      background: #fdf6ec;
      color: #e6a23c;
      font-weight: 600;
    }
  }

  .amount {
    color: #f56c6c;
    font-weight: 600;
  }
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;

  .action-item {
    cursor: pointer;

    .action-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 20px;
      background: #f5f7fa;
      border-radius: 8px;
      transition: all 0.2s;

      .el-icon {
        font-size: 28px;
        color: #409eff;
      }

      span {
        font-size: 13px;
        color: #606266;
      }

      &:hover {
        background: #ecf5ff;
        color: #409eff;
      }
    }
  }
}

.user-distribution {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 60px;
  padding: 30px 0;

  .distribution-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;

    .distribution-circle {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      &.new {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.old {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }

      .percent {
        font-size: 24px;
        font-weight: 600;
        color: #fff;
      }
    }

    .distribution-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #606266;

      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;

        &.new { background: #667eea; }
        &.old { background: #43e97b; }
      }
    }
  }
}
</style>
