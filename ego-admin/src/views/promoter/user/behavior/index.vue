<template>
  <div class="promoter-user-behavior-container">
    <el-card>
      <div class="section-header">
        <span>用户行为监控</span>
        <div class="user-info">
          <el-tag size="large">用户ID: {{ userId }}</el-tag>
          <el-tag size="large" type="info">{{ userInfo.nickname }}</el-tag>
          <el-tag size="large" :type="userInfo.isPromoter ? 'success' : 'info'">
            {{ userInfo.isPromoter ? '全民团长' : '普通用户' }}
          </el-tag>
          <el-button v-if="!userInfo.isAbnormal" type="danger" @click="handleMarkAbnormal">标记为异常用户</el-button>
          <el-button v-else type="success" @click="handleCancelAbnormal">取消异常标记</el-button>
        </div>
      </div>

      <!-- 行为记录标签页 -->
      <el-tabs v-model="activeTab">
        <el-tab-pane label="浏览记录" name="browse">
          <div class="behavior-list">
            <el-table :data="browseRecords" border stripe>
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="productName" label="商品名称" min-width="200" />
              <el-table-column prop="browseTime" label="浏览时间" width="180" />
              <el-table-column prop="duration" label="停留时间(秒)" width="120" />
              <el-table-column prop="source" label="来源" width="100">
                <template #default="{ row }">
                  <el-tag :type="getTagType(row.source)">{{ row.source }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="下单记录" name="order">
          <div class="behavior-list">
            <el-table :data="orderRecords" border stripe>
              <el-table-column prop="id" label="订单ID" width="120" />
              <el-table-column prop="orderTime" label="下单时间" width="180" />
              <el-table-column prop="amount" label="订单金额" width="120">
                <template #default="{ row }">
                  ¥{{ row.amount.toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="订单状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getOrderStatusTag(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="promoterId" label="推广人ID" width="100" />
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="售后记录" name="aftersales">
          <div class="behavior-list">
            <el-table :data="aftersalesRecords" border stripe>
              <el-table-column prop="id" label="售后ID" width="120" />
              <el-table-column prop="orderId" label="订单ID" width="120" />
              <el-table-column prop="applyTime" label="申请时间" width="180" />
              <el-table-column prop="reason" label="售后原因" min-width="200" />
              <el-table-column prop="status" label="处理状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getAftersalesStatusTag(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="推广记录" name="promotion">
          <div class="behavior-list">
            <el-table :data="promotionRecords" border stripe>
              <el-table-column prop="id" label="推广ID" width="120" />
              <el-table-column prop="productName" label="推广商品" min-width="200" />
              <el-table-column prop="promotionTime" label="推广时间" width="180" />
              <el-table-column prop="clicks" label="点击量" width="100" />
              <el-table-column prop="orders" label="转化订单" width="100" />
              <el-table-column prop="commission" label="获得佣金" width="120">
                <template #default="{ row }">
                  ¥{{ row.commission.toFixed(2) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute } from 'vue-router'

const route = useRoute()
const userId = route.query.id || '1'

// 用户信息
const userInfo = reactive({
  nickname: '用户1',
  isPromoter: true,
  isAbnormal: false
})

// 活跃标签
const activeTab = ref('browse')

// 浏览记录
const browseRecords = ref([
  {
    id: 1,
    productName: '商品1',
    browseTime: '2026-03-30 10:00:00',
    duration: 30,
    source: '首页'
  },
  {
    id: 2,
    productName: '商品2',
    browseTime: '2026-03-30 09:30:00',
    duration: 45,
    source: '搜索'
  },
  {
    id: 3,
    productName: '商品3',
    browseTime: '2026-03-30 09:00:00',
    duration: 20,
    source: '推广链接'
  }
])

// 下单记录
const orderRecords = ref([
  {
    id: 'ORD123456',
    orderTime: '2026-03-30 10:30:00',
    amount: 100.50,
    status: '已完成',
    promoterId: '1'
  },
  {
    id: 'ORD123457',
    orderTime: '2026-03-29 15:00:00',
    amount: 200.75,
    status: '已完成',
    promoterId: '0'
  },
  {
    id: 'ORD123458',
    orderTime: '2026-03-28 14:00:00',
    amount: 50.25,
    status: '售后中',
    promoterId: '1'
  }
])

// 售后记录
const aftersalesRecords = ref([
  {
    id: 'AS123456',
    orderId: 'ORD123458',
    applyTime: '2026-03-28 15:00:00',
    reason: '商品质量问题',
    status: '处理中'
  },
  {
    id: 'AS123457',
    orderId: 'ORD123455',
    applyTime: '2026-03-27 10:00:00',
    reason: '商品与描述不符',
    status: '已完成'
  }
])

// 推广记录
const promotionRecords = ref([
  {
    id: 'PRO123456',
    productName: '商品1',
    promotionTime: '2026-03-30 09:00:00',
    clicks: 50,
    orders: 5,
    commission: 50.00
  },
  {
    id: 'PRO123457',
    productName: '商品2',
    promotionTime: '2026-03-29 14:00:00',
    clicks: 30,
    orders: 3,
    commission: 30.00
  }
])

// 获取来源标签类型
const getTagType = (source: string) => {
  const typeMap: Record<string, string> = {
    '首页': 'primary',
    '搜索': 'success',
    '推广链接': 'warning'
  }
  return typeMap[source] || 'default'
}

// 获取订单状态标签
const getOrderStatusTag = (status: string) => {
  const typeMap: Record<string, string> = {
    '已完成': 'success',
    '售后中': 'warning',
    '待付款': 'info',
    '待发货': 'primary'
  }
  return typeMap[status] || 'default'
}

// 获取售后状态标签
const getAftersalesStatusTag = (status: string) => {
  const typeMap: Record<string, string> = {
    '已完成': 'success',
    '处理中': 'warning',
    '已拒绝': 'danger'
  }
  return typeMap[status] || 'default'
}

// 标记为异常用户
const handleMarkAbnormal = async () => {
  try {
    await ElMessageBox.confirm('确定要标记该用户为异常用户吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    // 这里应该调用后端接口标记异常用户
    userInfo.isAbnormal = true
    ElMessage.success('标记成功')
  } catch (error) {
    // 取消操作
  }
}

// 取消异常标记
const handleCancelAbnormal = async () => {
  try {
    await ElMessageBox.confirm('确定要取消该用户的异常标记吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
    // 这里应该调用后端接口取消异常标记
    userInfo.isAbnormal = false
    ElMessage.success('取消成功')
  } catch (error) {
    // 取消操作
  }
}

// 模拟获取用户信息
onMounted(() => {
  // 这里应该调用后端接口获取用户信息
  console.log('获取用户信息:', userId)
})
</script>

<style lang="scss" scoped>
.promoter-user-behavior-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }
  }

  .behavior-list {
    margin-top: 20px;
  }
}
</style>