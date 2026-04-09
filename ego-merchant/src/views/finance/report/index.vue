<template>
  <div class="finance-report-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="报表类型">
          <el-radio-group v-model="filterForm.reportType">
            <el-radio value="daily">日报</el-radio>
            <el-radio value="weekly">周报</el-radio>
            <el-radio value="monthly">月报</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="时间范围" v-if="filterForm.reportType === 'daily'">
          <el-date-picker
            v-model="filterForm.date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="时间范围" v-if="filterForm.reportType === 'weekly'">
          <el-date-picker
            v-model="filterForm.week"
            type="week"
            placeholder="选择周"
            value-format="YYYY-MM-DD"
            :first-day-of-week="1"
          />
        </el-form-item>
        <el-form-item label="时间范围" v-if="filterForm.reportType === 'monthly'">
          <el-date-picker
            v-model="filterForm.month"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button type="success" @click="handleExport">导出报表</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="summary-card">
      <template #header>
        <span>财务汇总</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">营业收入</div>
            <div class="stat-value income">¥{{ summary.revenue.toLocaleString() }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">营业支出</div>
            <div class="stat-value expense">-¥{{ summary.expense.toLocaleString() }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">净利润</div>
            <div class="stat-value" :class="summary.profit >= 0 ? 'income' : 'expense'">
              ¥{{ summary.profit.toLocaleString() }}
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-item">
            <div class="stat-label">团长佣金支出</div>
            <div class="stat-value expense">-¥{{ summary.commissionExpense.toLocaleString() }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="table-card">
      <el-table :data="reportList" border stripe v-loading="loading">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column label="订单收入" width="120" align="center">
          <template #default="{ row }">
            <span class="income-value">¥{{ row.orderIncome.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="营销收入" width="120" align="center">
          <template #default="{ row }">
            <span class="income-value">¥{{ row.marketingIncome.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="退款金额" width="120" align="center">
          <template #default="{ row }">
            <span class="expense-value">-¥{{ row.refundAmount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="平台扣点" width="120" align="center">
          <template #default="{ row }">
            <span class="expense-value">-¥{{ row.platformFee.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="团长佣金" width="120" align="center">
          <template #default="{ row }">
            <span class="expense-value">-¥{{ row.commission.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="净利润" width="120" align="center">
          <template #default="{ row }">
            <span :class="row.profit >= 0 ? 'income-value' : 'expense-value'">
              ¥{{ row.profit.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="订单数" width="80" align="center">
          <template #default="{ row }">
            <span>{{ row.orderCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewDetail(row)">详情</el-button>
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

    <el-dialog v-model="detailDialogVisible" :title="`${currentDate} 财务报表详情`" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日期">{{ currentDate }}</el-descriptions-item>
        <el-descriptions-item label="订单数">{{ currentReport?.orderCount }}</el-descriptions-item>
        <el-descriptions-item label="订单收入">¥{{ currentReport?.orderIncome }}</el-descriptions-item>
        <el-descriptions-item label="营销收入">¥{{ currentReport?.marketingIncome }}</el-descriptions-item>
        <el-descriptions-item label="退款金额">-¥{{ currentReport?.refundAmount }}</el-descriptions-item>
        <el-descriptions-item label="平台扣点">-¥{{ currentReport?.platformFee }}</el-descriptions-item>
        <el-descriptions-item label="团长佣金">-¥{{ currentReport?.commission }}</el-descriptions-item>
        <el-descriptions-item label="净利润">
          <span :class="(currentReport?.profit || 0) >= 0 ? 'income-value' : 'expense-value'">
            ¥{{ currentReport?.profit }}
          </span>
        </el-descriptions-item>
      </el-descriptions>

      <div class="order-detail-section" style="margin-top: 20px;">
        <div class="section-title">订单明细</div>
        <el-table :data="currentReport?.orderDetails || []" border size="small">
          <el-table-column prop="orderNo" label="订单编号" width="160" />
          <el-table-column prop="productName" label="商品名称" min-width="150" />
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
          <el-table-column label="订单金额" width="100" align="center">
            <template #default="{ row }">
              ¥{{ row.amount }}
            </template>
          </el-table-column>
          <el-table-column label="退款" width="100" align="center">
            <template #default="{ row }">
              <span v-if="row.refund > 0" class="expense-value">-¥{{ row.refund }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="佣金" width="100" align="center">
            <template #default="{ row }">
              <span class="expense-value">-¥{{ row.commission }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

interface ReportItem {
  date: string
  orderIncome: number
  marketingIncome: number
  refundAmount: number
  platformFee: number
  commission: number
  profit: number
  orderCount: number
  orderDetails?: OrderDetail[]
}

interface OrderDetail {
  orderNo: string
  productName: string
  quantity: number
  amount: number
  refund: number
  commission: number
}

const loading = ref(false)
const reportList = ref<ReportItem[]>([])
const detailDialogVisible = ref(false)
const currentDate = ref('')
const currentReport = ref<ReportItem | null>(null)

const filterForm = reactive({
  reportType: 'daily',
  date: '',
  week: '',
  month: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const summary = reactive({
  revenue: 125890.50,
  expense: 38560.00,
  profit: 87330.50,
  commissionExpense: 12890.00
})

const mockData: ReportItem[] = [
  { date: '2024-01-15', orderIncome: 12580, marketingIncome: 1580, refundAmount: 680, platformFee: 1258, commission: 1280, profit: 11942, orderCount: 45, orderDetails: [
    { orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', quantity: 1, amount: 68, refund: 0, commission: 6.8 },
    { orderNo: 'DD202401150002', productName: '内蒙古风干牛肉干', quantity: 2, amount: 256, refund: 0, commission: 25.6 }
  ]},
  { date: '2024-01-14', orderIncome: 9860, marketingIncome: 1200, refundAmount: 880, platformFee: 986, commission: 980, profit: 8214, orderCount: 38 },
  { date: '2024-01-13', orderIncome: 15200, marketingIncome: 2100, refundAmount: 0, platformFee: 1520, commission: 1520, profit: 14260, orderCount: 52 },
  { date: '2024-01-12', orderIncome: 8800, marketingIncome: 980, refundAmount: 1280, platformFee: 880, commission: 880, profit: 6740, orderCount: 32 },
  { date: '2024-01-11', orderIncome: 11200, marketingIncome: 1500, refundAmount: 0, platformFee: 1120, commission: 1120, profit: 10460, orderCount: 41 }
]

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    reportList.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleReset = () => {
  filterForm.date = ''
  filterForm.week = ''
  filterForm.month = ''
  handleSearch()
}

const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

const handleViewDetail = (row: ReportItem) => {
  currentDate.value = row.date
  currentReport.value = row
  detailDialogVisible.value = true
}

const handleExport = () => {
  ElMessage.success('报表导出成功')
}

onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
.finance-report-container {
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

.income-value {
  color: #67c23a;
  font-weight: 600;
}

.expense-value {
  color: #f56c6c;
  font-weight: 600;
}

.order-detail-section {
  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 12px;
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
