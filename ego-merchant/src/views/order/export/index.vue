<template>
  <div class="order-export-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="待付款" :value="1" />
            <el-option label="待发货" :value="2" />
            <el-option label="待收货" :value="3" />
            <el-option label="已完成" :value="4" />
          </el-select>
        </el-form-item>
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
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>订单列表</span>
          <div class="header-buttons">
            <el-button type="success" @click="handleExportExcel">
              <el-icon><Download /></el-icon>
              导出Excel
            </el-button>
            <el-button type="primary" @click="handlePrintReceipt">
              <el-icon><Printer /></el-icon>
              打印小票
            </el-button>
            <el-button type="warning" @click="handlePrintStock">
              <el-icon><Printer /></el-icon>
              打印发货单
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="orderList" border stripe>
        <el-table-column type="selection" width="50" />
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
            <div>{{ row.receiverName }}</div>
            <div class="phone">{{ row.receiverPhone }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="收货地址" min-width="200" />
        <el-table-column label="订单金额" width="120" align="center">
          <template #default="{ row }">
            <span class="amount">¥{{ row.totalAmount }}</span>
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

    <el-dialog v-model="previewDialogVisible" :title="previewTitle" width="600px">
      <div class="preview-content" v-html="previewHtml"></div>
      <template #footer>
        <el-button @click="previewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleDoPrint">打印</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture, Download, Printer } from '@element-plus/icons-vue'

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

const loading = ref(false)
const orderList = ref<OrderItem[]>([])
const previewDialogVisible = ref(false)
const previewTitle = ref('')
const previewHtml = ref('')

const filterForm = reactive({
  orderNo: '',
  status: 0,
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
  { id: 3, orderNo: 'DD202401140001', productName: '云南高原蓝莓', spec: '125g*4盒', productPrice: 88.00, quantity: 1, totalAmount: 95.00, freight: 7.00, receiverName: '王五', receiverPhone: '137****9012', address: '广州市天河区某某大道88号', status: 4, createTime: '2024-01-14 15:45:30' },
  { id: 4, orderNo: 'DD202401140002', productName: '阳澄湖大闸蟹', spec: '888型 公4两母3两', productPrice: 388.00, quantity: 1, totalAmount: 395.00, freight: 7.00, receiverName: '赵六', receiverPhone: '136****3456', address: '深圳市南山区某某科技园', status: 3, createTime: '2024-01-14 09:20:10' },
  { id: 5, orderNo: 'DD202401130001', productName: '东北五常大米', spec: '10kg装 有机稻花香', productPrice: 88.00, quantity: 2, totalAmount: 183.00, freight: 7.00, receiverName: '孙七', receiverPhone: '135****7890', address: '杭州市西湖区某某路200号', status: 4, createTime: '2024-01-13 14:30:45' }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = { 1: 'warning', 2: 'info', 3: 'primary', 4: 'success' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = { 1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成' }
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

const handleExportExcel = () => {
  ElMessage.success('导出成功')
}

const handlePrintReceipt = () => {
  previewTitle.value = '小票预览'
  previewHtml.value = `
    <div style="width: 300px; padding: 20px; font-family: monospace;">
      <h3 style="text-align: center; margin-bottom: 20px;">易购社区小店 商店</h3>
      <p style="margin: 8px 0;">订单号: DD202401150001</p>
      <p style="margin: 8px 0;">商品: 新疆阿克苏冰糖心苹果</p>
      <p style="margin: 8px 0;">规格: 10斤装 大果</p>
      <p style="margin: 8px 0;">数量: 1</p>
      <p style="margin: 8px 0;">金额: ¥68.00</p>
      <p style="margin: 8px 0;">运费: ¥7.00</p>
      <hr style="margin: 16px 0;">
      <p style="margin: 8px 0; text-align: right;">合计: ¥75.00</p>
      <hr style="margin: 16px 0;">
      <p style="margin: 8px 0;">收货人: 张三</p>
      <p style="margin: 8px 0;">电话: 138****1234</p>
      <p style="margin: 8px 0;">地址: 北京市朝阳区某某街道...</p>
      <hr style="margin: 16px 0;">
      <p style="text-align: center; font-size: 12px;">谢谢惠顾，欢迎下次光临！</p>
    </div>
  `
  previewDialogVisible.value = true
}

const handlePrintStock = () => {
  previewTitle.value = '发货单预览'
  previewHtml.value = `
    <div style="width: 600px; padding: 20px;">
      <h2 style="text-align: center; margin-bottom: 20px;">发货单</h2>
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
        <div>
          <p>订单号: DD202401150001</p>
          <p>下单时间: 2024-01-15 10:30:25</p>
        </div>
        <div>
          <p>收货人: 张三</p>
          <p>电话: 138****1234</p>
        </div>
      </div>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="border: 1px solid #ddd; padding: 8px;">商品名称</th>
            <th style="border: 1px solid #ddd; padding: 8px;">规格</th>
            <th style="border: 1px solid #ddd; padding: 8px;">数量</th>
            <th style="border: 1px solid #ddd; padding: 8px;">单价</th>
            <th style="border: 1px solid #ddd; padding: 8px;">小计</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">新疆阿克苏冰糖心苹果</td>
            <td style="border: 1px solid #ddd; padding: 8px;">10斤装 大果</td>
            <td style="border: 1px solid #ddd; padding: 8px;">1</td>
            <td style="border: 1px solid #ddd; padding: 8px;">¥68.00</td>
            <td style="border: 1px solid #ddd; padding: 8px;">¥68.00</td>
          </tr>
        </tbody>
      </table>
      <div style="text-align: right;">
        <p>商品金额: ¥68.00</p>
        <p>运费: ¥7.00</p>
        <p style="font-size: 18px; font-weight: bold;">合计: ¥75.00</p>
      </div>
      <div style="margin-top: 20px;">
        <p>收货地址: 北京市朝阳区某某街道某某小区1号楼101</p>
      </div>
    </div>
  `
  previewDialogVisible.value = true
}

const handleDoPrint = () => {
  ElMessage.success('打印功能需要浏览器支持，请使用Ctrl+P打印')
  previewDialogVisible.value = false
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.order-export-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-buttons {
      display: flex;
      gap: 8px;
    }
  }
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

.phone {
  font-size: 12px;
  color: #909399;
}

.amount {
  font-size: 14px;
  font-weight: 600;
  color: #f56c6c;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.preview-content {
  max-height: 500px;
  overflow-y: auto;
}
</style>
