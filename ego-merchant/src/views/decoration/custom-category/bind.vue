<template>
  <div class="category-bind-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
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
          <span>已关联商品</span>
          <el-button type="primary" @click="handleAddProduct">
            <el-icon><Plus /></el-icon>
            添加商品
          </el-button>
        </div>
      </template>

      <el-table :data="bindedProducts" border stripe>
        <el-table-column type="selection" width="50" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-price">¥{{ row.price }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="所属分类" width="150" />
        <el-table-column prop="sort" label="排序" width="100" align="center" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEditSort(row)">编辑排序</el-button>
            <el-button type="danger" link size="small" @click="handleUnbind(row)">解绑</el-button>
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

    <el-dialog v-model="addDialogVisible" title="添加商品" width="800px">
      <el-form :inline="true" :model="addFilterForm" class="add-filter-form">
        <el-form-item label="商品名称">
          <el-input v-model="addFilterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearchProduct">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="availableProducts" border stripe @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-price">¥{{ row.price }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="原分类" width="150" />
      </el-table>

      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddProduct">确定添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Picture } from '@element-plus/icons-vue'

interface BindProduct {
  id: number
  name: string
  price: number
  categoryName: string
  sort: number
}

interface AvailableProduct {
  id: number
  name: string
  price: number
  categoryName: string
}

const route = useRoute()
const categoryId = route.params.id

const filterForm = reactive({
  productName: ''
})

const addFilterForm = reactive({
  productName: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const bindedProducts = ref<BindProduct[]>([])
const availableProducts = ref<AvailableProduct[]>([])
const selectedProducts = ref<number[]>([])
const addDialogVisible = ref(false)

const mockBindedData: BindProduct[] = [
  { id: 1, name: '新疆阿克苏冰糖心苹果', price: 68.00, categoryName: '热门推荐', sort: 1 },
  { id: 2, name: '内蒙古风干牛肉干', price: 128.00, categoryName: '热门推荐', sort: 2 },
  { id: 3, name: '云南高原蓝莓', price: 88.00, categoryName: '当季热销', sort: 1 }
]

const mockAvailableData: AvailableProduct[] = [
  { id: 4, name: '阳澄湖大闸蟹', price: 388.00, categoryName: '未分类' },
  { id: 5, name: '东北五常大米', price: 88.00, categoryName: '特价促销' },
  { id: 6, name: '正宗金华火腿', price: 268.00, categoryName: '未分类' },
  { id: 7, name: '宁夏枸杞', price: 58.00, categoryName: '新品上市' }
]

const fetchData = () => {
  bindedProducts.value = mockBindedData
  pagination.total = mockBindedData.length
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.productName = ''
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleAddProduct = () => {
  availableProducts.value = mockAvailableData
  selectedProducts.value = []
  addDialogVisible.value = true
}

const handleSearchProduct = () => {
  ElMessage.info('搜索功能')
}

const handleSelectionChange = (selection: AvailableProduct[]) => {
  selectedProducts.value = selection.map(item => item.id)
}

const submitAddProduct = () => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning('请选择要添加的商品')
    return
  }
  ElMessage.success(`成功添加 ${selectedProducts.value.length} 个商品`)
  addDialogVisible.value = false
}

const handleEditSort = (row: BindProduct) => {
  ElMessage.info('编辑排序功能')
}

const handleUnbind = (row: BindProduct) => {
  bindedProducts.value = bindedProducts.value.filter(item => item.id !== row.id)
  pagination.total--
  ElMessage.success('解绑成功')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.category-bind-container {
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

    .product-price {
      font-size: 12px;
      color: #f56c6c;
    }
  }
}

.add-filter-form {
  margin-bottom: 16px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
