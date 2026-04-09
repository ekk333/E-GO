<template>
  <div class="promotion-product-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="推广状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="推广中" :value="1" />
            <el-option label="已结束" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="productList" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-price">售价: ¥{{ row.price }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="推广信息" width="180" align="center">
          <template #default="{ row }">
            <div class="promotion-info">
              <div>佣金比例: {{ row.commissionRate }}%</div>
              <div class="commission-amount">预估佣金: ¥{{ row.commissionAmount }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="推广数据" width="150" align="center">
          <template #default="{ row }">
            <div class="promotion-data">
              <div>分享次数: {{ row.shareCount }}</div>
              <div>成交订单: {{ row.orderCount }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" @change="handleToggle(row)" />
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="editDialogVisible" title="编辑推广设置" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="商品">
          <span>{{ editForm.productName }}</span>
        </el-form-item>
        <el-form-item label="佣金比例">
          <el-input-number v-model="editForm.commissionRate" :min="0" :max="100" :precision="0" />
          <span class="form-tip">%</span>
        </el-form-item>
        <el-form-item label="推广状态">
          <el-switch v-model="editForm.isActive" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

interface ProductItem {
  id: number
  productName: string
  price: number
  commissionRate: number
  commissionAmount: number
  shareCount: number
  orderCount: number
  isActive: number
  startTime: string
}

const loading = ref(false)
const productList = ref<ProductItem[]>([])
const editDialogVisible = ref(false)

const filterForm = reactive({
  productName: '',
  status: 0
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const editForm = reactive({
  id: 0,
  productName: '',
  commissionRate: 0,
  isActive: 1
})

const mockData: ProductItem[] = [
  { id: 1, productName: '新疆阿克苏冰糖心苹果', price: 68.00, commissionRate: 10, commissionAmount: 6.80, shareCount: 156, orderCount: 45, isActive: 1, startTime: '2024-01-10 10:00:00' },
  { id: 2, productName: '内蒙古风干牛肉干', price: 128.00, commissionRate: 15, commissionAmount: 19.20, shareCount: 89, orderCount: 23, isActive: 1, startTime: '2024-01-08 14:30:00' },
  { id: 3, productName: '云南高原蓝莓', price: 88.00, commissionRate: 12, commissionAmount: 10.56, shareCount: 45, orderCount: 12, isActive: 1, startTime: '2024-01-12 09:00:00' },
  { id: 4, productName: '阳澄湖大闸蟹', price: 388.00, commissionRate: 8, commissionAmount: 31.04, shareCount: 28, orderCount: 5, isActive: 0, startTime: '2024-01-05 16:00:00' },
  { id: 5, productName: '东北五常大米', price: 88.00, commissionRate: 10, commissionAmount: 8.80, shareCount: 67, orderCount: 18, isActive: 1, startTime: '2024-01-15 11:00:00' }
]

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    productList.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.productName = ''
  filterForm.status = 0
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleToggle = (row: ProductItem) => {
  const action = row.isActive === 1 ? '启用' : '停用'
  ElMessage.success(`${action}推广成功`)
}

const handleEdit = (row: ProductItem) => {
  Object.assign(editForm, {
    id: row.id,
    productName: row.productName,
    commissionRate: row.commissionRate,
    isActive: row.isActive
  })
  editDialogVisible.value = true
}

const submitEdit = () => {
  ElMessage.success('保存成功')
  editDialogVisible.value = false
  fetchData()
}

const handleDelete = (row: ProductItem) => {
  ElMessageBox.confirm('确定要删除该推广商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    productList.value = productList.value.filter(item => item.id !== row.id)
    pagination.total--
    ElMessage.success('删除成功')
  }).catch(() => {})
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.promotion-product-container {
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
    width: 60px;
    height: 60px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 24px;
    flex-shrink: 0;
  }

  .product-detail {
    .product-name {
      font-size: 14px;
      color: #303133;
      margin-bottom: 4px;
    }

    .product-price {
      font-size: 12px;
      color: #909399;
    }
  }
}

.promotion-info {
  font-size: 13px;
  color: #606266;

  .commission-amount {
    color: #67c23a;
    font-weight: 600;
    margin-top: 4px;
  }
}

.promotion-data {
  font-size: 13px;
  color: #606266;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
