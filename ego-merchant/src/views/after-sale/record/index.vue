<template>
  <div class="after-sale-record-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="售后单号">
          <el-input v-model="filterForm.afterSaleNo" placeholder="请输入售后单号" clearable />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="处理状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="已退款" :value="1" />
            <el-option label="已拒绝" :value="2" />
            <el-option label="已取消" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理时间">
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
          <el-button type="success" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="recordList" border stripe v-loading="loading">
        <el-table-column prop="id" label="售后单号" width="100" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" min-width="180">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-name">{{ row.productName }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="售后类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'primary' : 'warning'" size="small">
              {{ row.type === 1 ? '退款' : '退货退款' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="退款金额" width="120" align="center">
          <template #default="{ row }">
            <span class="refund-amount">¥{{ row.refundAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="处理状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="推广订单" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.isPromotion" type="success" size="small">是</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="佣金扣减" width="120" align="center">
          <template #default="{ row }">
            <span v-if="row.isPromotion && row.commissionDeduct" class="commission-deduct">
              -¥{{ row.commissionDeduct }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="160" />
        <el-table-column prop="handleTime" label="处理时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
          </template>
        </el-table-column>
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
      <template #header>
        <span>退款统计</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">退款订单数</div>
            <div class="stat-value">{{ summary.orderCount }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">退款总额</div>
            <div class="stat-value amount">¥{{ summary.totalRefund }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">佣金扣减总额</div>
            <div class="stat-value commission">-¥{{ summary.totalCommissionDeduct }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">实际损失</div>
            <div class="stat-value loss">¥{{ summary.actualLoss }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

interface RecordItem {
  id: number
  orderNo: string
  productName: string
  type: number
  refundAmount: number
  status: number
  isPromotion: boolean
  commissionDeduct?: number
  createTime: string
  handleTime: string
}

const loading = ref(false)
const recordList = ref<RecordItem[]>([])

const filterForm = reactive({
  afterSaleNo: '',
  orderNo: '',
  status: 0,
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const summary = reactive({
  orderCount: 156,
  totalRefund: 25890.50,
  totalCommissionDeduct: 1250.00,
  actualLoss: 24640.50
})

const mockData: RecordItem[] = [
  { id: 1001, orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', type: 1, refundAmount: 68.00, status: 1, isPromotion: true, commissionDeduct: 6.80, createTime: '2024-01-15 14:30:25', handleTime: '2024-01-15 15:20:00' },
  { id: 1002, orderNo: 'DD202401140001', productName: '内蒙古风干牛肉干', type: 2, refundAmount: 128.00, status: 1, isPromotion: false, createTime: '2024-01-14 10:20:15', handleTime: '2024-01-14 16:30:00' },
  { id: 1003, orderNo: 'DD202401130001', productName: '云南高原蓝莓', type: 1, refundAmount: 88.00, status: 1, isPromotion: true, commissionDeduct: 8.80, createTime: '2024-01-13 09:15:30', handleTime: '2024-01-13 11:00:00' },
  { id: 1004, orderNo: 'DD202401120001', productName: '阳澄湖大闸蟹', type: 2, refundAmount: 388.00, status: 1, isPromotion: false, createTime: '2024-01-12 16:45:10', handleTime: '2024-01-12 18:00:00' },
  { id: 1005, orderNo: 'DD202401110001', productName: '东北五常大米', type: 1, refundAmount: 88.00, status: 2, isPromotion: false, createTime: '2024-01-11 11:20:45', handleTime: '2024-01-11 14:00:00' },
  { id: 1006, orderNo: 'DD202401100001', productName: '正宗金华火腿', type: 1, refundAmount: 268.00, status: 3, isPromotion: true, commissionDeduct: 26.80, createTime: '2024-01-10 09:30:20', handleTime: '2024-01-10 10:00:00' }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = { 1: 'success', 2: 'danger', 3: 'info' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = { 1: '已退款', 2: '已拒绝', 3: '已取消' }
  return texts[status] || '未知'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    recordList.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.afterSaleNo = ''
  filterForm.orderNo = ''
  filterForm.status = 0
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleView = (row: RecordItem) => {
  ElMessage.info('查看详情功能开发中')
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.after-sale-record-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;

  .product-image-placeholder {
    width: 40px;
    height: 40px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 18px;
    flex-shrink: 0;
  }

  .product-name {
    font-size: 14px;
    color: #303133;
  }
}

.refund-amount {
  font-size: 14px;
  font-weight: 600;
  color: #f56c6c;
}

.commission-deduct {
  color: #e6a23c;
  font-weight: 600;
}

.summary-card {
  .stat-item {
    text-align: center;
    padding: 16px;

    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #303133;

      &.amount {
        color: #f56c6c;
      }

      &.commission {
        color: #e6a23c;
      }

      &.loss {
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
