<template>
  <div class="commission-container">
    <el-card class="filter-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="佣金明细" name="detail" />
        <el-tab-pane label="结算记录" name="settlement" />
        <el-tab-pane label="退款扣款" name="refund" />
      </el-tabs>

      <el-form :inline="true" :model="filterForm" class="filter-form" v-if="activeTab === 'detail'">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="用户">
          <el-input v-model="filterForm.userName" placeholder="请输入用户" clearable />
        </el-form-item>
        <el-form-item label="时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="订单信息" min-width="180">
          <template #default="{ row }">
            <div class="order-info">
              <div class="order-no">订单号: {{ row.orderNo }}</div>
              <div class="product-name">{{ row.productName }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单金额" width="120" align="center">
          <template #default="{ row }">
            <span class="order-amount">¥{{ row.orderAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="佣金比例" width="100" align="center">
          <template #default="{ row }">
            <span class="commission-rate">{{ row.commissionRate }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="佣金金额" width="120" align="center">
          <template #default="{ row }">
            <span class="commission-amount">¥{{ row.commissionAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="userName" label="推广用户" width="120" />
        <el-table-column label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'primary' : 'warning'" size="small">
              {{ row.type === 1 ? '自购' : '分享' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="时间" width="160" />
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-card class="summary-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">累计佣金</div>
            <div class="summary-value">¥{{ summary.totalCommission }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">待结算佣金</div>
            <div class="summary-value warning">¥{{ summary.pendingCommission }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">已结算佣金</div>
            <div class="summary-value success">¥{{ summary.settledCommission }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">退款扣款</div>
            <div class="summary-value danger">-¥{{ summary.refundDeduction }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'

interface CommissionItem {
  id: number
  orderNo: string
  productName: string
  orderAmount: number
  commissionRate: number
  commissionAmount: number
  userName: string
  type: number
  status: number
  createTime: string
}

const activeTab = ref('detail')
const loading = ref(false)
const tableData = ref<CommissionItem[]>([])

const filterForm = reactive({
  orderNo: '',
  userName: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const summary = reactive({
  totalCommission: 12580.50,
  pendingCommission: 2350.00,
  settledCommission: 9850.00,
  refundDeduction: 620.00
})

const mockData: CommissionItem[] = [
  { id: 1, orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', orderAmount: 68.00, commissionRate: 10, commissionAmount: 6.80, userName: '张三', type: 1, status: 2, createTime: '2024-01-15 10:30:25' },
  { id: 2, orderNo: 'DD202401150002', productName: '内蒙古风干牛肉干', orderAmount: 128.00, commissionRate: 15, commissionAmount: 19.20, userName: '李四', type: 2, status: 2, createTime: '2024-01-15 11:20:15' },
  { id: 3, orderNo: 'DD202401140001', productName: '云南高原蓝莓', orderAmount: 88.00, commissionRate: 10, commissionAmount: 8.80, userName: '王五', type: 1, status: 1, createTime: '2024-01-14 15:45:30' },
  { id: 4, orderNo: 'DD202401140002', productName: '阳澄湖大闸蟹', orderAmount: 388.00, commissionRate: 12, commissionAmount: 46.56, userName: '赵六', type: 2, status: 2, createTime: '2024-01-14 09:20:10' },
  { id: 5, orderNo: 'DD202401130001', productName: '东北五常大米', orderAmount: 88.00, commissionRate: 10, commissionAmount: 8.80, userName: '孙七', type: 1, status: 3, createTime: '2024-01-13 14:30:45' }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = { 1: 'warning', 2: 'success', 3: 'info' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = { 1: '待结算', 2: '已结算', 3: '已退款' }
  return texts[status] || '未知'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.orderNo = ''
  filterForm.userName = ''
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.commission-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.order-info {
  .order-no {
    font-size: 12px;
    color: #909399;
    margin-bottom: 4px;
  }

  .product-name {
    font-size: 14px;
    color: #303133;
  }
}

.order-amount {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.commission-rate {
  color: #909399;
}

.commission-amount {
  font-size: 14px;
  font-weight: 600;
  color: #67c23a;
}

.summary-card {
  .summary-item {
    text-align: center;
    padding: 16px;

    .summary-label {
      font-size: 14px;
      color: #909399;
      margin-bottom: 8px;
    }

    .summary-value {
      font-size: 24px;
      font-weight: 600;
      color: #303133;

      &.warning {
        color: #e6a23c;
      }

      &.success {
        color: #67c23a;
      }

      &.danger {
        color: #f56c6c;
      }
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
