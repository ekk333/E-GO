<template>
  <div class="finance-withdraw-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="提现状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="申请中" :value="1" />
            <el-option label="处理中" :value="2" />
            <el-option label="已到账" :value="3" />
            <el-option label="已拒绝" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="summary-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">提现次数</div>
            <div class="stat-value">{{ summary.withdrawCount }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">提现总额</div>
            <div class="stat-value">¥{{ summary.totalAmount.toLocaleString() }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">手续费总额</div>
            <div class="stat-value">¥{{ summary.totalFee.toLocaleString() }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">实际到账</div>
            <div class="stat-value">¥{{ summary.actualAmount.toLocaleString() }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="table-card">
      <el-table :data="withdrawList" border stripe v-loading="loading">
        <el-table-column prop="id" label="提现单号" width="160" />
        <el-table-column label="提现金额" width="120" align="center">
          <template #default="{ row }">
            <span class="withdraw-amount">¥{{ row.amount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="收款账户" min-width="180">
          <template #default="{ row }">
            <div class="account-info">
              <div class="account-type">{{ row.accountType === 'bank' ? '银行卡' : '支付宝' }}</div>
              <div class="account-detail">{{ row.account }}</div>
              <div class="account-name">{{ row.accountName }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="手续费" width="100" align="center">
          <template #default="{ row }">
            <span class="fee">¥{{ row.fee }}</span>
          </template>
        </el-table-column>
        <el-table-column label="实际到账" width="120" align="center">
          <template #default="{ row }">
            <span class="actual-amount">¥{{ row.actualAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="160" />
        <el-table-column prop="processTime" label="处理时间" width="160">
          <template #default="{ row }">
            {{ row.processTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="arriveTime" label="到账时间" width="160">
          <template #default="{ row }">
            {{ row.arriveTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="提现详情" width="500px">
      <el-descriptions :column="1" border v-if="currentWithdraw">
        <el-descriptions-item label="提现单号">{{ currentWithdraw.id }}</el-descriptions-item>
        <el-descriptions-item label="提现金额">¥{{ currentWithdraw.amount }}</el-descriptions-item>
        <el-descriptions-item label="收款方式">{{ currentWithdraw.accountType === 'bank' ? '银行卡' : '支付宝' }}</el-descriptions-item>
        <el-descriptions-item label="收款账户">{{ currentWithdraw.account }}</el-descriptions-item>
        <el-descriptions-item label="账户姓名">{{ currentWithdraw.accountName }}</el-descriptions-item>
        <el-descriptions-item label="手续费">¥{{ currentWithdraw.fee }}</el-descriptions-item>
        <el-descriptions-item label="实际到账">¥{{ currentWithdraw.actualAmount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentWithdraw.status)" size="small">
            {{ getStatusText(currentWithdraw.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ currentWithdraw.applyTime }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ currentWithdraw.processTime || '处理中' }}</el-descriptions-item>
        <el-descriptions-item label="到账时间">{{ currentWithdraw.arriveTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" v-if="currentWithdraw.remark">
          {{ currentWithdraw.remark }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

interface WithdrawItem {
  id: string
  amount: number
  accountType: string
  account: string
  accountName: string
  fee: number
  actualAmount: number
  status: number
  applyTime: string
  processTime?: string
  arriveTime?: string
  remark?: string
}

const loading = ref(false)
const withdrawList = ref<WithdrawItem[]>([])
const detailDialogVisible = ref(false)
const currentWithdraw = ref<WithdrawItem | null>(null)

const filterForm = reactive({
  dateRange: [] as string[],
  status: 0
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const summary = reactive({
  withdrawCount: 25,
  totalAmount: 158000,
  totalFee: 790,
  actualAmount: 157210
})

const mockData: WithdrawItem[] = [
  { id: 'TX202401150001', amount: 10000, accountType: 'bank', account: '工商银行 **** 1234', accountName: '张三', fee: 50, actualAmount: 9950, status: 3, applyTime: '2024-01-15 10:30:25', processTime: '2024-01-15 12:00:00', arriveTime: '2024-01-15 15:30:00' },
  { id: 'TX202401120001', amount: 5000, accountType: 'alipay', account: 'zhangsan@alipay.com', accountName: '张三', fee: 25, actualAmount: 4975, status: 3, applyTime: '2024-01-12 14:20:15', processTime: '2024-01-12 16:00:00', arriveTime: '2024-01-12 18:00:00' },
  { id: 'TX202401100001', amount: 8000, accountType: 'bank', account: '农业银行 **** 5678', accountName: '李四', fee: 40, actualAmount: 7960, status: 3, applyTime: '2024-01-10 09:15:30', processTime: '2024-01-10 11:00:00', arriveTime: '2024-01-10 14:00:00' },
  { id: 'TX202401080001', amount: 3000, accountType: 'bank', account: '建设银行 **** 9012', accountName: '王五', fee: 15, actualAmount: 2985, status: 4, applyTime: '2024-01-08 16:45:10', processTime: '2024-01-08 17:00:00', remark: '账户信息错误' },
  { id: 'TX202401050001', amount: 12000, accountType: 'bank', account: '中国银行 **** 3456', accountName: '赵六', fee: 60, actualAmount: 11940, status: 3, applyTime: '2024-01-05 10:00:00', processTime: '2024-01-05 12:00:00', arriveTime: '2024-01-05 16:00:00' }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = { 1: 'warning', 2: 'primary', 3: 'success', 4: 'danger' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = { 1: '申请中', 2: '处理中', 3: '已到账', 4: '已拒绝' }
  return texts[status] || '未知'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    withdrawList.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.dateRange = []
  filterForm.status = 0
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleView = (row: WithdrawItem) => {
  currentWithdraw.value = row
  detailDialogVisible.value = true
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.finance-withdraw-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.summary-card {
  margin-bottom: 20px;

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
    }
  }
}

.table-card {
  margin-bottom: 20px;
}

.account-info {
  .account-type {
    font-size: 12px;
    color: #909399;
  }

  .account-detail {
    font-size: 14px;
    color: #303133;
  }

  .account-name {
    font-size: 12px;
    color: #606266;
  }
}

.withdraw-amount {
  font-size: 14px;
  font-weight: 600;
  color: #f56c6c;
}

.fee {
  color: #909399;
}

.actual-amount {
  color: #67c23a;
  font-weight: 600;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
