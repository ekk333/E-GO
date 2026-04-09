<template>
  <div class="promotion-order-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="推广人">
          <el-input v-model="filterForm.promoterName" placeholder="请输入推广人" clearable />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="待结算" :value="1" />
            <el-option label="已结算" :value="2" />
            <el-option label="已退款" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="orderList" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" min-width="180">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-price">¥{{ row.productPrice }} x {{ row.quantity }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单金额" width="120" align="center">
          <template #default="{ row }">
            <span class="order-amount">¥{{ row.orderAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="推广信息" width="150" align="center">
          <template #default="{ row }">
            <div class="promotion-info">
              <div>推广人: {{ row.promoterName }}</div>
              <div class="commission">佣金: ¥{{ row.commission }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="推广类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.promotionType === 1 ? 'primary' : 'warning'" size="small">
              {{ row.promotionType === 1 ? '自购' : '分享' }}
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
        <el-table-column prop="createTime" label="下单时间" width="160" />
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
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">推广订单数</div>
            <div class="summary-value">{{ summary.orderCount }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">订单总金额</div>
            <div class="summary-value">¥{{ summary.totalAmount }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">累计佣金</div>
            <div class="summary-value success">¥{{ summary.totalCommission }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-item">
            <div class="summary-label">已结算佣金</div>
            <div class="summary-value">¥{{ summary.settledCommission }}</div>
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

interface OrderItem {
  id: number
  orderNo: string
  productName: string
  productPrice: number
  quantity: number
  orderAmount: number
  promoterName: string
  commission: number
  promotionType: number
  status: number
  createTime: string
}

const loading = ref(false)
const orderList = ref<OrderItem[]>([])

const filterForm = reactive({
  orderNo: '',
  productName: '',
  promoterName: '',
  status: 0
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const summary = reactive({
  orderCount: 156,
  totalAmount: 25890.00,
  totalCommission: 2589.00,
  settledCommission: 2150.00
})

const mockData: OrderItem[] = [
  { id: 1, orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', productPrice: 68.00, quantity: 1, orderAmount: 68.00, promoterName: '张三', commission: 6.80, promotionType: 1, status: 2, createTime: '2024-01-15 10:30:25' },
  { id: 2, orderNo: 'DD202401150002', productName: '内蒙古风干牛肉干', productPrice: 128.00, quantity: 1, orderAmount: 128.00, promoterName: '李四', commission: 19.20, promotionType: 2, status: 2, createTime: '2024-01-15 11:20:15' },
  { id: 3, orderNo: 'DD202401140001', productName: '云南高原蓝莓', productPrice: 88.00, quantity: 2, orderAmount: 176.00, promoterName: '王五', commission: 17.60, promotionType: 1, status: 1, createTime: '2024-01-14 15:45:30' },
  { id: 4, orderNo: 'DD202401140002', productName: '阳澄湖大闸蟹', productPrice: 388.00, quantity: 1, orderAmount: 388.00, promoterName: '赵六', commission: 31.04, promotionType: 2, status: 2, createTime: '2024-01-14 09:20:10' },
  { id: 5, orderNo: 'DD202401130001', productName: '东北五常大米', productPrice: 88.00, quantity: 2, orderAmount: 176.00, promoterName: '孙七', commission: 17.60, promotionType: 1, status: 3, createTime: '2024-01-13 14:30:45' }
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
    orderList.value = mockData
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
  filterForm.productName = ''
  filterForm.promoterName = ''
  filterForm.status = 0
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleView = (row: OrderItem) => {
  ElMessage.info('查看订单功能开发中')
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.promotion-order-container {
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

    .product-price {
      font-size: 12px;
      color: #909399;
    }
  }
}

.order-amount {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.promotion-info {
  font-size: 13px;
  color: #606266;

  .commission {
    color: #67c23a;
    font-weight: 600;
    margin-top: 4px;
  }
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

      &.success {
        color: #67c23a;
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
