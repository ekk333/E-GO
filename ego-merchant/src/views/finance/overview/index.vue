<template>
  <div class="finance-overview-container">
    <el-card class="summary-card">
      <template #header>
        <span>资金概况</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-icon available">
              <el-icon><Wallet /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">可用余额</div>
              <div class="stat-value">¥{{ summary.availableBalance.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">待结算金额</div>
              <div class="stat-value">¥{{ summary.pendingBalance.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-icon settled">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">已结算金额</div>
              <div class="stat-value">¥{{ summary.settledBalance.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 24px;">
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-icon income">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">累计收入</div>
              <div class="stat-value income">¥{{ summary.totalIncome.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-icon platform">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">平台扣点金额</div>
              <div class="stat-value platform">-¥{{ summary.platformFee.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-icon commission">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">团长佣金支出</div>
              <div class="stat-value commission">-¥{{ summary.commissionExpense.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="withdraw-card">
      <template #header>
        <span>提现管理</span>
        <el-button type="primary" size="small" @click="handleWithdraw">
          <el-icon><Money /></el-icon>
          申请提现
        </el-button>
      </template>

      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="提现状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="申请中" :value="1" />
            <el-option label="处理中" :value="2" />
            <el-option label="已到账" :value="3" />
            <el-option label="已拒绝" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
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

      <el-table :data="withdrawList" border stripe>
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
            </div>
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
        <el-table-column prop="arriveTime" label="到账时间" width="160">
          <template #default="{ row }">
            {{ row.arriveTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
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

    <el-dialog v-model="withdrawDialogVisible" title="申请提现" width="500px">
      <el-form :model="withdrawForm" label-width="100px">
        <el-form-item label="可提现金额">
          <span class="available-amount">¥{{ summary.availableBalance.toLocaleString() }}</span>
        </el-form-item>
        <el-form-item label="提现金额" required>
          <el-input-number
            v-model="withdrawForm.amount"
            :min="1"
            :max="summary.availableBalance"
            :precision="2"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="收款方式" required>
          <el-radio-group v-model="withdrawForm.accountType">
            <el-radio value="bank">银行卡</el-radio>
            <el-radio value="alipay">支付宝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="收款账户" required>
          <el-input v-model="withdrawForm.account" placeholder="请输入账户信息" style="width: 280px" />
        </el-form-item>
        <el-form-item label="账户姓名" required>
          <el-input v-model="withdrawForm.accountName" placeholder="请输入账户姓名" style="width: 200px" />
        </el-form-item>
        <el-form-item label="手续费">
          <span class="fee">¥{{ calculateFee }} ( {{ feeRate }}% )</span>
        </el-form-item>
        <el-form-item label="实际到账">
          <span class="actual-amount">¥{{ actualAmount }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="withdrawDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitWithdraw">确认提现</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="提现详情" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="提现单号">{{ currentWithdraw?.id }}</el-descriptions-item>
        <el-descriptions-item label="提现金额">¥{{ currentWithdraw?.amount }}</el-descriptions-item>
        <el-descriptions-item label="收款方式">{{ currentWithdraw?.accountType === 'bank' ? '银行卡' : '支付宝' }}</el-descriptions-item>
        <el-descriptions-item label="收款账户">{{ currentWithdraw?.account }}</el-descriptions-item>
        <el-descriptions-item label="账户姓名">{{ currentWithdraw?.accountName }}</el-descriptions-item>
        <el-descriptions-item label="手续费">¥{{ currentWithdraw?.fee }}</el-descriptions-item>
        <el-descriptions-item label="实际到账">¥{{ currentWithdraw?.actualAmount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentWithdraw?.status || 0)" size="small">
            {{ getStatusText(currentWithdraw?.status || 0) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ currentWithdraw?.applyTime }}</el-descriptions-item>
        <el-descriptions-item label="到账时间">{{ currentWithdraw?.arriveTime || '处理中' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Wallet, Clock, Money, TrendCharts, OfficeBuilding, User } from '@element-plus/icons-vue'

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
  arriveTime?: string
}

const summary = reactive({
  availableBalance: 258690.50,
  pendingBalance: 35680.00,
  settledBalance: 895600.00,
  totalIncome: 1258900.50,
  platformFee: 125890.05,
  commissionExpense: 258960.00
})

const filterForm = reactive({
  status: 0,
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const withdrawDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentWithdraw = ref<WithdrawItem | null>(null)
const feeRate = 0.5

const withdrawForm = reactive({
  amount: 0,
  accountType: 'bank',
  account: '',
  accountName: ''
})

const withdrawList = ref<WithdrawItem[]>([
  { id: 'TX202401150001', amount: 10000, accountType: 'bank', account: '工商银行 **** 1234', accountName: '张三', fee: 50, actualAmount: 9950, status: 3, applyTime: '2024-01-15 10:30:25', arriveTime: '2024-01-15 15:30:00' },
  { id: 'TX202401120001', amount: 5000, accountType: 'alipay', account: 'zhangsan@alipay.com', accountName: '张三', fee: 25, actualAmount: 4975, status: 3, applyTime: '2024-01-12 14:20:15', arriveTime: '2024-01-12 18:00:00' },
  { id: 'TX202401100001', amount: 8000, accountType: 'bank', account: '农业银行 **** 5678', accountName: '李四', fee: 40, actualAmount: 7960, status: 2, applyTime: '2024-01-10 09:15:30' },
  { id: 'TX202401080001', amount: 3000, accountType: 'bank', account: '建设银行 **** 9012', accountName: '王五', fee: 15, actualAmount: 2985, status: 4, applyTime: '2024-01-08 16:45:10', arriveTime: '2024-01-08 16:45:10' }
])

const calculateFee = computed(() => {
  return (withdrawForm.amount * feeRate / 100).toFixed(2)
})

const actualAmount = computed(() => {
  return (withdrawForm.amount - Number(calculateFee)).toFixed(2)
})

const getStatusType = (status: number) => {
  const types: Record<number, string> = { 1: 'warning', 2: 'primary', 3: 'success', 4: 'danger' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = { 1: '申请中', 2: '处理中', 3: '已到账', 4: '已拒绝' }
  return texts[status] || '未知'
}

const handleSearch = () => {
  pagination.page = 1
}

const handleReset = () => {
  filterForm.status = 0
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {}
const handlePageChange = () => {}

const handleWithdraw = () => {
  withdrawForm.amount = 0
  withdrawForm.accountType = 'bank'
  withdrawForm.account = ''
  withdrawForm.accountName = ''
  withdrawDialogVisible.value = true
}

const submitWithdraw = () => {
  if (withdrawForm.amount <= 0) {
    ElMessage.warning('请输入正确的提现金额')
    return
  }
  if (!withdrawForm.account) {
    ElMessage.warning('请输入收款账户')
    return
  }
  if (!withdrawForm.accountName) {
    ElMessage.warning('请输入账户姓名')
    return
  }
  ElMessage.success('提现申请已提交，请等待处理')
  withdrawDialogVisible.value = false
}

const handleView = (row: WithdrawItem) => {
  currentWithdraw.value = row
  detailDialogVisible.value = true
}

onMounted(() => {
  pagination.total = withdrawList.value.length
})
</script>

<style scoped lang="scss">
.finance-overview-container {
  padding: 20px;
}

.summary-card {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;

  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    color: #fff;

    &.available {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &.pending {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    &.settled {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }

    &.income {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
    }

    &.platform {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
    }

    &.commission {
      background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
    }
  }

  .stat-info {
    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: #303133;

      &.income {
        color: #67c23a;
      }

      &.platform {
        color: #f56c6c;
      }

      &.commission {
        color: #e6a23c;
      }
    }
  }
}

.withdraw-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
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
}

.withdraw-amount {
  font-size: 16px;
  font-weight: 600;
  color: #f56c6c;
}

.available-amount {
  font-size: 18px;
  font-weight: 600;
  color: #67c23a;
}

.fee {
  color: #909399;
}

.actual-amount {
  font-size: 18px;
  font-weight: 600;
  color: #f56c6c;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
