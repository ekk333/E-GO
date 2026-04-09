<template>
  <div class="finance-income-container">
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
        <el-form-item label="收入类型">
          <el-select v-model="filterForm.type" placeholder="全部" clearable style="width: 140px">
            <el-option label="全部" :value="0" />
            <el-option label="订单收入" :value="1" />
            <el-option label="营销收入" :value="2" />
            <el-option label="退款金额" :value="3" />
            <el-option label="平台扣点" :value="4" />
            <el-option label="团长佣金支出" :value="5" />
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
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-label">总收入</div>
            <div class="stat-value income">+¥{{ summary.totalIncome.toLocaleString() }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-label">总支出</div>
            <div class="stat-value expense">-¥{{ summary.totalExpense.toLocaleString() }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-label">净收入</div>
            <div class="stat-value" :class="summary.netIncome >= 0 ? 'income' : 'expense'">
              {{ summary.netIncome >= 0 ? '+' : '' }}¥{{ summary.netIncome.toLocaleString() }}
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="table-card">
      <el-table :data="incomeList" border stripe v-loading="loading">
        <el-table-column prop="id" label="流水号" width="160" />
        <el-table-column prop="orderNo" label="关联订单" width="180">
          <template #default="{ row }">
            <span v-if="row.orderNo">{{ row.orderNo }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="收入类型" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="120" align="center">
          <template #default="{ row }">
            <span :class="getAmountClass(row.type)">
              {{ row.type === 4 || row.type === 5 ? '-' : '+' }}¥{{ row.amount.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="说明" min-width="200">
          <template #default="{ row }">
            <span class="description">{{ row.description }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="时间" width="160" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

interface IncomeItem {
  id: string
  orderNo?: string
  type: number
  amount: number
  description: string
  createTime: string
}

const loading = ref(false)
const incomeList = ref<IncomeItem[]>([])

const filterForm = reactive({
  dateRange: [] as string[],
  type: 0
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const summary = reactive({
  totalIncome: 258960.50,
  totalExpense: 125890.05,
  netIncome: 133070.45
})

const mockData: IncomeItem[] = [
  { id: 'ZF202401150001', orderNo: 'DD202401150001', type: 1, amount: 68.00, description: '商品销售收入', createTime: '2024-01-15 10:30:25' },
  { id: 'ZF202401150002', orderNo: 'DD202401150002', type: 1, amount: 128.00, description: '商品销售收入', createTime: '2024-01-15 11:20:15' },
  { id: 'YX202401150001', type: 2, amount: 15.00, description: '拼团活动收入', createTime: '2024-01-15 12:00:00' },
  { id: 'TK202401140001', orderNo: 'DD202401100001', type: 3, amount: 68.00, description: '退款-商品销售', createTime: '2024-01-14 15:30:20' },
  { id: 'KD202401140001', type: 4, amount: 12.50, description: '平台服务费扣点', createTime: '2024-01-14 16:00:00' },
  { id: 'YJ202401140001', orderNo: 'DD202401100002', type: 5, amount: 6.80, description: '团长佣金支出-张三', createTime: '2024-01-14 16:30:00' },
  { id: 'ZF202401140001', orderNo: 'DD202401140001', type: 1, amount: 88.00, description: '商品销售收入', createTime: '2024-01-14 09:15:30' },
  { id: 'ZF202401130001', orderNo: 'DD202401130001', type: 1, amount: 388.00, description: '商品销售收入', createTime: '2024-01-13 14:20:45' },
  { id: 'YX202401130001', type: 2, amount: 8.80, description: '秒杀活动收入', createTime: '2024-01-13 15:00:00' },
  { id: 'KD202401130001', type: 4, amount: 35.00, description: '平台服务费扣点', createTime: '2024-01-13 16:00:00' }
]

const getTypeTag = (type: number) => {
  const tags: Record<number, string> = { 1: 'success', 2: 'warning', 3: 'info', 4: 'danger', 5: 'danger' }
  return tags[type] || 'info'
}

const getTypeText = (type: number) => {
  const texts: Record<number, string> = { 1: '订单收入', 2: '营销收入', 3: '退款金额', 4: '平台扣点', 5: '佣金支出' }
  return texts[type] || '未知'
}

const getAmountClass = (type: number) => {
  return type === 4 || type === 5 ? 'expense-amount' : 'income-amount'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    incomeList.value = mockData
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
  filterForm.type = 0
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.finance-income-container {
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

      &.income {
        color: #67c23a;
      }

      &.expense {
        color: #f56c6c;
      }
    }
  }
}

.table-card {
  margin-bottom: 20px;
}

.income-amount {
  color: #67c23a;
  font-weight: 600;
}

.expense-amount {
  color: #f56c6c;
  font-weight: 600;
}

.description {
  font-size: 13px;
  color: #606266;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
