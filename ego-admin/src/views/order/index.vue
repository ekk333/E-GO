<template>
  <div class="order-management-container">
    <el-card>
      <div class="section-header">
        <span>全平台订单</span>
      </div>

      <div class="order-header">
        <el-button type="primary" @click="handleExportOrder">导出订单</el-button>
        <el-button type="warning" @click="handleExportPromotionOrder">导出推广订单</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="orderSearchForm">
          <el-form-item label="订单状态">
            <el-select v-model="orderSearchForm.status" placeholder="请选择订单状态" clearable>
              <el-option label="待支付" :value="0" />
              <el-option label="已支付" :value="1" />
              <el-option label="待核销" :value="2" />
              <el-option label="已完成" :value="3" />
              <el-option label="已取消" :value="4" />
              <el-option label="退款中" :value="5" />
              <el-option label="已退款" :value="6" />
            </el-select>
          </el-form-item>
          <el-form-item label="订单号">
            <el-input v-model="orderSearchForm.orderNo" placeholder="请输入订单号" clearable />
          </el-form-item>
          <el-form-item label="商家名称">
            <el-input v-model="orderSearchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="推广团长">
            <el-input v-model="orderSearchForm.promoterName" placeholder="请输入推广团长" clearable />
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="orderSearchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearchOrder">查询</el-button>
            <el-button @click="handleResetOrder">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="orderList" v-loading="orderLoading" border stripe @selection-change="handleOrderSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderNo" label="订单号" min-width="180" />
        <el-table-column prop="merchantName" label="商家名称" width="120" />
        <el-table-column prop="totalAmount" label="订单金额" width="100" />
        <el-table-column prop="status" label="订单状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getOrderStatusType(row.status)">
              {{ getOrderStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="promoterName" label="推广团长" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column prop="payTime" label="支付时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewOrder(row)">查看</el-button>
            <el-button link type="warning" @click="handleHandleException(row)" v-if="isExceptionOrder(row)">处理异常</el-button>
            <el-button link type="danger" @click="handleCloseOrder(row)" v-if="row.status === 0">关闭订单</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="orderPagination.page"
          v-model:page-size="orderPagination.size"
          :total="orderPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleOrderSizeChange"
          @current-change="handleOrderPageChange"
        />
      </div>

      <!-- 订单详情对话框 -->
      <el-dialog v-model="orderDetailDialogVisible" title="订单详情" width="800px">
        <el-form :model="orderDetailForm" label-width="120px">
          <el-form-item label="订单号">
            <el-input v-model="orderDetailForm.orderNo" disabled />
          </el-form-item>
          <el-form-item label="商家名称">
            <el-input v-model="orderDetailForm.merchantName" disabled />
          </el-form-item>
          <el-form-item label="用户信息">
            <el-input v-model="orderDetailForm.userInfo" disabled />
          </el-form-item>
          <el-form-item label="订单金额">
            <el-input v-model="orderDetailForm.totalAmount" disabled />
          </el-form-item>
          <el-form-item label="订单状态">
            <el-input :value="getOrderStatusText(orderDetailForm.status)" disabled />
          </el-form-item>
          <el-form-item label="推广团长">
            <el-input v-model="orderDetailForm.promoterName" disabled />
          </el-form-item>
          <el-form-item label="商品信息">
            <el-table :data="orderDetailForm.products" border style="width: 100%">
              <el-table-column prop="name" label="商品名称" min-width="200" />
              <el-table-column prop="price" label="价格" width="100" />
              <el-table-column prop="quantity" label="数量" width="80" />
              <el-table-column prop="subtotal" label="小计" width="100" />
            </el-table>
          </el-form-item>
          <el-form-item label="支付信息">
            <el-input v-model="orderDetailForm.payInfo" disabled />
          </el-form-item>
          <el-form-item label="核销信息">
            <el-input v-model="orderDetailForm.verifyInfo" disabled />
          </el-form-item>
          <el-form-item label="售后信息">
            <el-input v-model="orderDetailForm.afterSaleInfo" disabled />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="orderDetailDialogVisible = false">关闭</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const activeTab = ref('order')
const orderDetailDialogVisible = ref(false)
const arbitrateDialogVisible = ref(false)
const selectedOrders = ref<any[]>([])
const selectedAfterSales = ref<any[]>([])

// 全平台订单相关
const orderSearchForm = reactive({
  status: null,
  orderNo: '',
  merchantName: '',
  promoterName: '',
  timeRange: []
})

const orderPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const orderList = ref([
  {
    orderNo: '202603300001',
    merchantName: '测试商家1',
    totalAmount: 199.9,
    status: 1,
    promoterName: '测试团长1',
    createTime: '2026-03-30 10:00:00',
    payTime: '2026-03-30 10:05:00'
  },
  {
    orderNo: '202603300002',
    merchantName: '测试商家2',
    totalAmount: 299.9,
    status: 0,
    promoterName: '',
    createTime: '2026-03-30 09:30:00',
    payTime: ''
  },
  {
    orderNo: '202603290001',
    merchantName: '测试商家1',
    totalAmount: 99.9,
    status: 5,
    promoterName: '测试团长2',
    createTime: '2026-03-29 16:00:00',
    payTime: '2026-03-29 16:05:00'
  }
])

const orderLoading = ref(false)

const orderDetailForm = reactive({
  orderNo: '',
  merchantName: '',
  userInfo: '',
  totalAmount: 0,
  status: 0,
  promoterName: '',
  products: [],
  payInfo: '',
  verifyInfo: '',
  afterSaleInfo: ''
})

// 交易流水相关
const flowSearchForm = reactive({
  type: null,
  orderNo: '',
  merchantName: '',
  promoterName: '',
  timeRange: []
})

const flowPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const flowList = ref([
  {
    id: 1,
    orderNo: '202603300001',
    type: 1,
    amount: 199.9,
    merchantName: '测试商家1',
    promoterName: '测试团长1',
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    orderNo: '202603300001',
    type: 5,
    amount: 19.99,
    merchantName: '测试商家1',
    promoterName: '测试团长1',
    createTime: '2026-03-30 10:05:00'
  },
  {
    id: 3,
    orderNo: '202603290001',
    type: 3,
    amount: -99.9,
    merchantName: '测试商家1',
    promoterName: '测试团长2',
    createTime: '2026-03-29 16:30:00'
  }
])

const flowLoading = ref(false)

// 售后仲裁相关
const afterSaleSearchForm = reactive({
  orderNo: '',
  merchantName: '',
  userName: '',
  promoterName: '',
  timeRange: []
})

const afterSalePagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const afterSaleList = ref([
  {
    id: 1,
    orderNo: '202603290001',
    merchantName: '测试商家1',
    userName: '测试用户1',
    reason: '商品质量问题',
    promoterName: '测试团长2',
    createTime: '2026-03-29 16:30:00'
  },
  {
    id: 2,
    orderNo: '202603280001',
    merchantName: '测试商家2',
    userName: '测试用户2',
    reason: '商品与描述不符',
    promoterName: '测试团长1',
    createTime: '2026-03-28 14:00:00'
  }
])

const afterSaleLoading = ref(false)

const arbitrateForm = reactive({
  orderNo: '',
  merchantName: '',
  userName: '',
  reason: '',
  result: 1,
  remark: '',
  deductCommission: true
})

// 订单相关方法
const handleSearchOrder = () => {
  orderLoading.value = true
  setTimeout(() => {
    orderLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetOrder = () => {
  orderSearchForm.status = null
  orderSearchForm.orderNo = ''
  orderSearchForm.merchantName = ''
  orderSearchForm.promoterName = ''
  orderSearchForm.timeRange = []
  handleSearchOrder()
}

const handleOrderSizeChange = () => {
  handleSearchOrder()
}

const handleOrderPageChange = () => {
  handleSearchOrder()
}

const handleOrderSelectionChange = (rows: any[]) => {
  selectedOrders.value = rows
}

const handleExportOrder = () => {
  ElMessage.success('订单导出成功')
}

const handleExportPromotionOrder = () => {
  ElMessage.success('推广订单导出成功')
}

const handleViewOrder = (row: any) => {
  Object.assign(orderDetailForm, {
    ...row,
    userInfo: '测试用户1',
    products: [
      { name: '测试商品1', price: 99.9, quantity: 1, subtotal: 99.9 },
      { name: '测试商品2', price: 99.9, quantity: 1, subtotal: 99.9 }
    ],
    payInfo: '微信支付',
    verifyInfo: '未核销',
    afterSaleInfo: '无'
  })
  orderDetailDialogVisible.value = true
}

const handleHandleException = (row: any) => {
  ElMessage.info('处理异常订单')
}

const handleCloseOrder = (row: any) => {
  ElMessageBox.confirm('确定要关闭该订单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('订单已关闭')
  })
}

const isExceptionOrder = (row: any) => {
  return [0, 5].includes(row.status)
}

const getOrderStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'info', 2: 'primary', 3: 'success', 4: 'danger', 5: 'warning', 6: 'danger' }
  return types[status] || 'info'
}

const getOrderStatusText = (status: number) => {
  const texts: any = { 0: '待支付', 1: '已支付', 2: '待核销', 3: '已完成', 4: '已取消', 5: '退款中', 6: '已退款' }
  return texts[status] || '未知'
}

// 交易流水相关方法
const handleSearchFlow = () => {
  flowLoading.value = true
  setTimeout(() => {
    flowLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetFlow = () => {
  flowSearchForm.type = null
  flowSearchForm.orderNo = ''
  flowSearchForm.merchantName = ''
  flowSearchForm.promoterName = ''
  flowSearchForm.timeRange = []
  handleSearchFlow()
}

const handleFlowSizeChange = () => {
  handleSearchFlow()
}

const handleFlowPageChange = () => {
  handleSearchFlow()
}

const handleExportFlow = () => {
  ElMessage.success('流水导出成功')
}

const handleViewFlow = (row: any) => {
  ElMessage.info('查看流水详情')
}

const getFlowTypeType = (type: number) => {
  const types: any = { 1: 'success', 2: 'info', 3: 'danger', 4: 'primary', 5: 'warning' }
  return types[type] || 'info'
}

const getFlowTypeText = (type: number) => {
  const texts: any = { 1: '交易流水', 2: '支付流水', 3: '退款流水', 4: '分账流水', 5: '佣金流水' }
  return texts[type] || '未知'
}

// 售后仲裁相关方法
const handleSearchAfterSale = () => {
  afterSaleLoading.value = true
  setTimeout(() => {
    afterSaleLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetAfterSale = () => {
  afterSaleSearchForm.orderNo = ''
  afterSaleSearchForm.merchantName = ''
  afterSaleSearchForm.userName = ''
  afterSaleSearchForm.promoterName = ''
  afterSaleSearchForm.timeRange = []
  handleSearchAfterSale()
}

const handleAfterSaleSizeChange = () => {
  handleSearchAfterSale()
}

const handleAfterSalePageChange = () => {
  handleSearchAfterSale()
}

const handleAfterSaleSelectionChange = (rows: any[]) => {
  selectedAfterSales.value = rows
}

const handleBatchArbitrate = () => {
  if (selectedAfterSales.value.length === 0) {
    ElMessage.warning('请选择要仲裁的售后订单')
    return
  }
  ElMessage.success('批量仲裁成功')
}

const handleViewAfterSale = (row: any) => {
  ElMessage.info('查看售后详情')
}

const handleArbitrate = (row: any) => {
  Object.assign(arbitrateForm, {
    ...row,
    result: 1,
    remark: '',
    deductCommission: true
  })
  arbitrateDialogVisible.value = true
}

const handleSaveArbitrate = () => {
  if (!arbitrateForm.remark) {
    ElMessage.warning('请输入仲裁意见')
    return
  }
  arbitrateDialogVisible.value = false
  ElMessage.success('仲裁成功')
}

onMounted(() => {
  handleSearchOrder()
  handleSearchFlow()
  handleSearchAfterSale()
})
</script>

<style lang="scss" scoped>
.order-management-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .order-header,
  .flow-header,
  .afterSale-header {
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