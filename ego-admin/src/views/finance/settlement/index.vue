<template>
  <div class="finance-settlement-container">
    <el-card>
      <div class="section-header">
        <span>商家结算报表</span>
        <el-button type="primary" @click="handleExport">导出报表</el-button>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="商家名称">
            <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item label="结算状态">
            <el-select v-model="searchForm.status" placeholder="请选择结算状态">
              <el-option label="待结算" :value="0" />
              <el-option label="已结算" :value="1" />
              <el-option label="部分结算" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据明细 -->
      <div class="data-table">
        <el-card>
          <template #header>
            <span>结算明细</span>
          </template>
          <el-table :data="settlementList" border stripe>
            <el-table-column prop="merchantName" label="商家名称" min-width="150" />
            <el-table-column prop="settlementAmount" label="结算总金额" width="120" />
            <el-table-column prop="platformRate" label="平台扣点比例" width="120" />
            <el-table-column prop="platformAmount" label="平台扣点金额" width="120" />
            <el-table-column prop="settledAmount" label="已结算金额" width="120" />
            <el-table-column prop="unsettledAmount" label="待结算金额" width="120" />
            <el-table-column prop="orderCount" label="订单数" width="100" />
            <el-table-column prop="settlementDate" label="结算日期" width="150" />
            <el-table-column prop="status" label="结算状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewDetail(row)">查看</el-button>
                <el-button link type="success" @click="handleSettle(row)" v-if="row.status !== 1">结算</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.size"
              :total="pagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handlePageChange"
            />
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="结算详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="商家名称">
          <el-input v-model="detailForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="结算总金额">
          <el-input v-model="detailForm.settlementAmount" disabled />
        </el-form-item>
        <el-form-item label="平台扣点比例">
          <el-input v-model="detailForm.platformRate" disabled />
        </el-form-item>
        <el-form-item label="平台扣点金额">
          <el-input v-model="detailForm.platformAmount" disabled />
        </el-form-item>
        <el-form-item label="已结算金额">
          <el-input v-model="detailForm.settledAmount" disabled />
        </el-form-item>
        <el-form-item label="待结算金额">
          <el-input v-model="detailForm.unsettledAmount" disabled />
        </el-form-item>
        <el-form-item label="订单数">
          <el-input v-model="detailForm.orderCount" disabled />
        </el-form-item>
        <el-form-item label="结算日期">
          <el-input v-model="detailForm.settlementDate" disabled />
        </el-form-item>
        <el-form-item label="结算状态">
          <el-input :value="getStatusText(detailForm.status)" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 结算对话框 -->
    <el-dialog v-model="settleDialogVisible" title="结算操作" width="600px">
      <el-form :model="settleForm" label-width="120px">
        <el-form-item label="商家名称">
          <el-input v-model="settleForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="待结算金额">
          <el-input v-model="settleForm.unsettledAmount" disabled />
        </el-form-item>
        <el-form-item label="结算金额" required>
          <el-input v-model="settleForm.settleAmount" placeholder="请输入结算金额" />
        </el-form-item>
        <el-form-item label="结算方式">
          <el-select v-model="settleForm.paymentMethod" placeholder="请选择结算方式">
            <el-option label="银行转账" :value="1" />
            <el-option label="支付宝" :value="2" />
            <el-option label="微信" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="settleForm.remark" type="textarea" :rows="4" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="settleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmSettle">确定结算</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  merchantName: '',
  dateRange: [] as Date[],
  status: null
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 结算明细
const settlementList = ref([
  {
    id: 1,
    merchantName: '测试商家1',
    settlementAmount: '¥50,000.00',
    platformRate: '5%',
    platformAmount: '¥2,500.00',
    settledAmount: '¥30,000.00',
    unsettledAmount: '¥17,500.00',
    orderCount: 500,
    settlementDate: '2026-03-30',
    status: 2
  },
  {
    id: 2,
    merchantName: '测试商家2',
    settlementAmount: '¥30,000.00',
    platformRate: '5%',
    platformAmount: '¥1,500.00',
    settledAmount: '¥30,000.00',
    unsettledAmount: '¥0.00',
    orderCount: 300,
    settlementDate: '2026-03-25',
    status: 1
  },
  {
    id: 3,
    merchantName: '测试商家3',
    settlementAmount: '¥20,000.00',
    platformRate: '5%',
    platformAmount: '¥1,000.00',
    settledAmount: '¥0.00',
    unsettledAmount: '¥19,000.00',
    orderCount: 200,
    settlementDate: '2026-03-30',
    status: 0
  },
  {
    id: 4,
    merchantName: '测试商家4',
    settlementAmount: '¥40,000.00',
    platformRate: '5%',
    platformAmount: '¥2,000.00',
    settledAmount: '¥20,000.00',
    unsettledAmount: '¥18,000.00',
    orderCount: 400,
    settlementDate: '2026-03-28',
    status: 2
  },
  {
    id: 5,
    merchantName: '测试商家5',
    settlementAmount: '¥60,000.00',
    platformRate: '5%',
    platformAmount: '¥3,000.00',
    settledAmount: '¥60,000.00',
    unsettledAmount: '¥0.00',
    orderCount: 600,
    settlementDate: '2026-03-20',
    status: 1
  }
])

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  merchantName: '',
  settlementAmount: '',
  platformRate: '',
  platformAmount: '',
  settledAmount: '',
  unsettledAmount: '',
  orderCount: '',
  settlementDate: '',
  status: 0
})

// 结算对话框
const settleDialogVisible = ref(false)
const settleForm = reactive({
  merchantName: '',
  unsettledAmount: '',
  settleAmount: '',
  paymentMethod: 1,
  remark: ''
})

// 获取状态类型
const getStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'success', 2: 'info' }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: number) => {
  const texts: any = { 0: '待结算', 1: '已结算', 2: '部分结算' }
  return texts[status] || '未知'
}

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.merchantName = ''
  searchForm.dateRange = []
  searchForm.status = null
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  Object.assign(detailForm, row)
  detailDialogVisible.value = true
}

// 处理结算
const handleSettle = (row: any) => {
  Object.assign(settleForm, {
    merchantName: row.merchantName,
    unsettledAmount: row.unsettledAmount,
    settleAmount: row.unsettledAmount,
    paymentMethod: 1,
    remark: ''
  })
  settleDialogVisible.value = true
}

// 处理确认结算
const handleConfirmSettle = () => {
  if (!settleForm.settleAmount) {
    ElMessage.warning('请输入结算金额')
    return
  }
  ElMessageBox.confirm('确定要进行结算操作吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    settleDialogVisible.value = false
    ElMessage.success('结算成功')
  })
}

// 处理分页
const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}
</script>

<style lang="scss" scoped>
.finance-settlement-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .data-table {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>