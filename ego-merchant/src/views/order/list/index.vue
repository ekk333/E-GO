<template>
  <div class="order-list-container">
    <el-card class="filter-card">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="待付款" name="pending" />
        <el-tab-pane label="待发货" name="paid" />
        <el-tab-pane label="待收货" name="shipped" />
        <el-tab-pane label="已完成" name="completed" />
        <el-tab-pane label="已取消" name="cancelled" />
      </el-tabs>

      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="用户">
          <el-input v-model="filterForm.userName" placeholder="请输入用户" clearable />
        </el-form-item>
        <el-form-item label="下单时间">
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
      <el-table :data="orderList" border stripe v-loading="loading">
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-spec">{{ row.spec }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="收货人" width="120">
          <template #default="{ row }">
            <div class="receiver">
              <div>{{ row.receiverName }}</div>
              <div class="phone">{{ row.receiverPhone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单金额" width="120" align="center">
          <template #default="{ row }">
            <div class="amount">
              <div class="total">¥{{ row.totalAmount }}</div>
              <div class="freight">含运费: ¥{{ row.freight }}</div>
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
        <el-table-column prop="createTime" label="下单时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 2"
              type="success"
              link
              size="small"
              @click="handlePrepare(row)"
            >
              准备发货
            </el-button>
            <el-button
              v-if="row.status === 1"
              type="warning"
              link
              size="small"
              @click="handleClose(row)"
            >
              关闭
            </el-button>
            <el-button type="info" link size="small" @click="handleNote(row)">备注</el-button>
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

    <el-dialog v-model="detailDialogVisible" title="订单详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单编号">{{ currentOrder?.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(currentOrder?.status || 0)" size="small">
            {{ getStatusText(currentOrder?.status || 0) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="收货人">{{ currentOrder?.receiverName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentOrder?.receiverPhone }}</el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="2">{{ currentOrder?.address }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ currentOrder?.productName }}</el-descriptions-item>
        <el-descriptions-item label="商品规格">{{ currentOrder?.spec }}</el-descriptions-item>
        <el-descriptions-item label="商品价格">¥{{ currentOrder?.productPrice }}</el-descriptions-item>
        <el-descriptions-item label="购买数量">{{ currentOrder?.quantity }}</el-descriptions-item>
        <el-descriptions-item label="订单总额">¥{{ currentOrder?.totalAmount }}</el-descriptions-item>
        <el-descriptions-item label="运费">¥{{ currentOrder?.freight }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ currentOrder?.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

interface OrderItem {
  id: number
  orderNo: string
  productName: string
  spec: string
  productPrice: number
  quantity: number
  totalAmount: number
  freight: number
  receiverName: string
  receiverPhone: string
  address: string
  status: number
  createTime: string
}

const activeTab = ref('all')
const loading = ref(false)
const orderList = ref<OrderItem[]>([])
const detailDialogVisible = ref(false)
const currentOrder = ref<OrderItem | null>(null)

const filterForm = reactive({
  orderNo: '',
  productName: '',
  userName: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const mockData: OrderItem[] = [
  { id: 1, orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', spec: '10斤装 大果', productPrice: 68.00, quantity: 1, totalAmount: 75.00, freight: 7.00, receiverName: '张三', receiverPhone: '138****1234', address: '北京市朝阳区某某街道某某小区1号楼101', status: 4, createTime: '2024-01-15 10:30:25' },
  { id: 2, orderNo: 'DD202401150002', productName: '内蒙古风干牛肉干', spec: '500g/袋 五香味', productPrice: 128.00, quantity: 2, totalAmount: 263.00, freight: 7.00, receiverName: '李四', receiverPhone: '139****5678', address: '上海市浦东新区某某路100号', status: 2, createTime: '2024-01-15 11:20:15' },
  { id: 3, orderNo: 'DD202401140001', productName: '云南高原蓝莓', spec: '125g*4盒', productPrice: 88.00, quantity: 1, totalAmount: 95.00, freight: 7.00, receiverName: '王五', receiverPhone: '137****9012', address: '广州市天河区某某大道88号', status: 3, createTime: '2024-01-14 15:45:30' },
  { id: 4, orderNo: 'DD202401140002', productName: '阳澄湖大闸蟹', spec: '888型 公4两母3两', productPrice: 388.00, quantity: 1, totalAmount: 395.00, freight: 7.00, receiverName: '赵六', receiverPhone: '136****3456', address: '深圳市南山区某某科技园', status: 5, createTime: '2024-01-14 09:20:10' },
  { id: 5, orderNo: 'DD202401130001', productName: '东北五常大米', spec: '10kg装 有机稻花香', productPrice: 88.00, quantity: 2, totalAmount: 183.00, freight: 7.00, receiverName: '孙七', receiverPhone: '135****7890', address: '杭州市西湖区某某路200号', status: 4, createTime: '2024-01-13 14:30:45' }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = { 1: 'warning', 2: 'info', 3: 'primary', 4: 'success', 5: 'danger', 6: 'info' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = { 1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成', 5: '已取消', 6: '已退款' }
  return texts[status] || '未知'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    orderList.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleTabChange = () => {
  pagination.page = 1
  fetchData()
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.orderNo = ''
  filterForm.productName = ''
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

const handleView = (row: OrderItem) => {
  currentOrder.value = row
  detailDialogVisible.value = true
}

const handlePrepare = (row: OrderItem) => {
  ElMessageBox.confirm('确认准备发货？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    row.status = 3
    ElMessage.success('已标记准备发货')
  }).catch(() => {})
}

const handleClose = (row: OrderItem) => {
  ElMessageBox.confirm('确定要关闭该订单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 5
    ElMessage.success('订单已关闭')
  }).catch(() => {})
}

const handleNote = (row: OrderItem) => {
  ElMessage.info('备注功能开发中')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.order-list-container {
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
    width: 50px;
    height: 50px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 20px;
    flex-shrink: 0;
  }

  .product-detail {
    .product-name {
      font-size: 14px;
      color: #303133;
    }

    .product-spec {
      font-size: 12px;
      color: #909399;
    }
  }
}

.receiver {
  font-size: 13px;

  .phone {
    font-size: 12px;
    color: #909399;
  }
}

.amount {
  .total {
    font-size: 14px;
    font-weight: 600;
    color: #f56c6c;
  }

  .freight {
    font-size: 12px;
    color: #909399;
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
