<template>
  <div class="public-product-container">
    <el-card>
      <div class="section-header">
        <span>公共商品库管理</span>
        <el-button type="primary" @click="handleAddProduct">新增公共商品</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="商品名称">
            <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable />
          </el-form-item>
          <el-form-item label="商品状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="上架" :value="1" />
              <el-option label="下架" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="审核状态">
            <el-select v-model="searchForm.auditStatus" placeholder="请选择审核状态" clearable>
              <el-option label="待审核" :value="0" />
              <el-option label="已通过" :value="1" />
              <el-option label="已驳回" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="productList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="categoryName" label="所属类目" width="120" />
        <el-table-column prop="price" label="价格" width="100" />
        <el-table-column prop="stock" label="库存" width="80" />
        <el-table-column prop="status" label="商品状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditStatus" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getAuditStatusType(row.auditStatus)">
              {{ getAuditStatusText(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="promotionEnabled" label="全民推广" width="100">
          <template #default="{ row }">
            <el-tag :type="row.promotionEnabled ? 'success' : 'info'">
              {{ row.promotionEnabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewProduct(row)">查看</el-button>
            <el-button link type="warning" @click="handleEditProduct(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteProduct(row.id)">删除</el-button>
            <el-button link type="success" @click="handleAuditProduct(row)" v-if="row.auditStatus === 0">审核</el-button>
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

    <!-- 商品编辑对话框 -->
    <el-dialog v-model="productDialogVisible" :title="productDialogTitle" width="800px">
      <el-form :model="productForm" label-width="120px">
        <el-form-item label="商品名称" required>
          <el-input v-model="productForm.productName" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="所属类目" required>
          <el-select v-model="productForm.categoryId" placeholder="请选择类目" style="width: 100%">
            <el-option v-for="category in categoryList" :key="category.id" :label="category.name" :value="category.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="价格" required>
          <el-input-number v-model="productForm.price" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="库存" required>
          <el-input-number v-model="productForm.stock" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="商品图片">
          <el-upload
            class="upload-demo"
            action="#"
            multiple
            :show-file-list="true"
            :on-change="handleImageUpload"
            :auto-upload="false"
          >
            <el-button type="primary">选择图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input v-model="productForm.description" type="textarea" :rows="4" placeholder="请输入商品描述" />
        </el-form-item>
        <el-form-item label="全民团长推广">
          <el-switch v-model="productForm.promotionEnabled" active-text="启用" inactive-text="禁用" />
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="productForm.auditStatus" placeholder="请选择审核状态" style="width: 100%">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已驳回" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="productDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveProduct">确定</el-button>
      </template>
    </el-dialog>

    <!-- 商品审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="商品审核" width="500px">
      <el-form :model="auditForm" label-width="80px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="2">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="驳回原因" v-if="auditForm.result === 2">
          <el-input v-model="auditForm.reason" type="textarea" :rows="4" placeholder="请输入驳回原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAuditConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const productDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const currentProduct = ref<any>({})

const searchForm = reactive({
  productName: '',
  status: null,
  auditStatus: null
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const productForm = reactive({
  id: 0,
  productName: '',
  categoryId: null,
  price: 0,
  stock: 0,
  images: [] as string[],
  description: '',
  promotionEnabled: false,
  auditStatus: 0
})

const auditForm = reactive({
  result: 1,
  reason: ''
})

const productList = ref([
  {
    id: 1,
    productName: '红富士苹果',
    categoryName: '食品生鲜 > 水果 > 苹果',
    price: 9.9,
    stock: 100,
    status: 1,
    auditStatus: 1,
    promotionEnabled: true
  },
  {
    id: 2,
    productName: '新鲜白菜',
    categoryName: '食品生鲜 > 蔬菜 > 白菜',
    price: 2.99,
    stock: 200,
    status: 1,
    auditStatus: 1,
    promotionEnabled: false
  },
  {
    id: 3,
    productName: '测试商品',
    categoryName: '日用百货 > 清洁用品',
    price: 19.9,
    stock: 50,
    status: 0,
    auditStatus: 0,
    promotionEnabled: true
  }
])

const categoryList = ref([
  { id: 3, name: '苹果' },
  { id: 4, name: '香蕉' },
  { id: 6, name: '白菜' },
  { id: 9, name: '清洁用品' }
])

const productDialogTitle = computed(() => productForm.id ? '编辑商品' : '新增公共商品')

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  searchForm.productName = ''
  searchForm.status = null
  searchForm.auditStatus = null
  handleSearch()
}

const handleAddProduct = () => {
  Object.assign(productForm, { id: 0, productName: '', categoryId: null, price: 0, stock: 0, images: [], description: '', promotionEnabled: false, auditStatus: 0 })
  productDialogVisible.value = true
}

const handleEditProduct = (row: any) => {
  currentProduct.value = { ...row }
  Object.assign(productForm, { ...row })
  productDialogVisible.value = true
}

const handleDeleteProduct = (id: number) => {
  ElMessageBox.confirm('确定要删除该商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleViewProduct = (row: any) => {
  currentProduct.value = { ...row }
  ElMessage.info('查看商品详情')
}

const handleAuditProduct = (row: any) => {
  currentProduct.value = { ...row }
  auditForm.result = 1
  auditForm.reason = ''
  auditDialogVisible.value = true
}

const handleSaveProduct = () => {
  if (!productForm.productName) {
    ElMessage.warning('请输入商品名称')
    return
  }
  productDialogVisible.value = false
  ElMessage.success('保存成功')
}

const handleAuditConfirm = () => {
  if (auditForm.result === 2 && !auditForm.reason) {
    ElMessage.warning('请填写驳回原因')
    return
  }
  auditDialogVisible.value = false
  ElMessage.success(auditForm.result === 1 ? '审核通过' : '已驳回')
}

const handleImageUpload = (file: any) => {
  productForm.images.push(URL.createObjectURL(file.raw))
}

const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

const getAuditStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'success', 2: 'danger' }
  return types[status] || 'info'
}

const getAuditStatusText = (status: number) => {
  const texts: any = { 0: '待审核', 1: '已通过', 2: '已驳回' }
  return texts[status] || '未知'
}

onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.public-product-container {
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

  .upload-demo {
    margin-top: 10px;
  }
}
</style>
