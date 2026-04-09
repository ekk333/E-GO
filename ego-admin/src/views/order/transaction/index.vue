<template>
  <div class="transaction-container">
    <el-card>
      <div class="section-header">
        <span>交易流水管理</span>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="流水类型">
            <el-select v-model="searchForm.type" placeholder="请选择流水类型" clearable>
              <el-option label="全部" :value="-1" />
              <el-option label="支付流水" :value="1" />
              <el-option label="退款流水" :value="2" />
              <el-option label="分账流水" :value="3" />
              <el-option label="佣金流水" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item label="商家">
            <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="订单号">
            <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" clearable />
          </el-form-item>
          <el-form-item label="推广团长">
            <el-input v-model="searchForm.promoterName" placeholder="请输入团长姓名" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button type="success" @click="handleExport">导出流水报表</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="transactionList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="type" label="流水类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeType(row.type)">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100" />
        <el-table-column prop="merchantName" label="商家名称" width="120" />
        <el-table-column prop="promoterName" label="推广团长" width="120" />
        <el-table-column prop="createTime" label="交易时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">
              {{ row.status === 1 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">查看</el-button>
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

    <!-- 流水详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="流水详情" width="600px">
      <el-form :model="transactionDetail" label-width="120px">
        <el-form-item label="流水ID">
          <el-input v-model="transactionDetail.id" disabled />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="transactionDetail.orderNo" disabled />
        </el-form-item>
        <el-form-item label="流水类型">
          <el-input :value="getTypeText(transactionDetail.type)" disabled />
        </el-form-item>
        <el-form-item label="金额">
          <el-input v-model="transactionDetail.amount" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="transactionDetail.merchantName" disabled />
        </el-form-item>
        <el-form-item label="推广团长">
          <el-input v-model="transactionDetail.promoterName" disabled />
        </el-form-item>
        <el-form-item label="交易时间">
          <el-input v-model="transactionDetail.createTime" disabled />
        </el-form-item>
        <el-form-item label="状态">
          <el-input :value="transactionDetail.status === 1 ? '成功' : '失败'" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const detailDialogVisible = ref(false)

const searchForm = reactive({
  type: -1,
  timeRange: [],
  merchantName: '',
  orderNo: '',
  promoterName: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const transactionList = ref([
  {
    id: 1,
    orderNo: '202603300001',
    type: 1,
    amount: 1000,
    merchantName: '商家1',
    promoterName: '团长1',
    status: 1,
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    orderNo: '202603290001',
    type: 2,
    amount: 500,
    merchantName: '商家2',
    promoterName: '团长2',
    status: 1,
    createTime: '2026-03-29 16:00:00'
  },
  {
    id: 3,
    orderNo: '202603300001',
    type: 4,
    amount: 100,
    merchantName: '商家1',
    promoterName: '团长1',
    status: 1,
    createTime: '2026-03-30 10:00:00'
  }
])

const transactionDetail = reactive({
  id: 0,
  orderNo: '',
  type: 0,
  amount: 0,
  merchantName: '',
  promoterName: '',
  status: 0,
  createTime: ''
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  searchForm.type = -1
  searchForm.timeRange = []
  searchForm.merchantName = ''
  searchForm.orderNo = ''
  searchForm.promoterName = ''
  handleSearch()
}

const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('流水报表导出成功')
}

const handleView = (row: any) => {
  Object.assign(transactionDetail, row)
  detailDialogVisible.value = true
}

const getTypeType = (type: number) => {
  const types: any = { 1: 'success', 2: 'danger', 3: 'primary', 4: 'warning' }
  return types[type] || 'info'
}

const getTypeText = (type: number) => {
  const texts: any = { 1: '支付流水', 2: '退款流水', 3: '分账流水', 4: '佣金流水' }
  return texts[type] || '未知'
}

onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.transaction-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>