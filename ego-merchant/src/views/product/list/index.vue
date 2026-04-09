<template>
  <div class="product-list-container">
    <el-card class="filter-card">
      <div class="filter-header">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索商品名称"
          style="width: 240px"
          clearable
          @clear="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select v-model="filterStatus" placeholder="商品状态" style="width: 140px" clearable>
          <el-option label="全部" value="" />
          <el-option label="上架" value="1" />
          <el-option label="下架" value="0" />
          <el-option label="售罄" value="2" />
        </el-select>
        <el-select v-model="filterCategory" placeholder="商品类目" style="width: 160px" clearable>
          <el-option label="全部类目" value="" />
          <el-option label="水果生鲜" value="1" />
          <el-option label="粮油调味" value="2" />
          <el-option label="酒水饮料" value="3" />
        </el-select>
        <el-select v-model="filterGroupBuying" placeholder="团购商品" style="width: 140px" clearable>
          <el-option label="全部" value="" />
          <el-option label="团购商品" value="1" />
          <el-option label="普通商品" value="0" />
        </el-select>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="table-header">
          <span>商品列表</span>
          <div class="header-actions">
            <el-button type="primary" @click="handlePublish">
              <el-icon><Plus /></el-icon>
              发布商品
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="productList" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column label="商品信息" min-width="280">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-subtitle">{{ row.subtitle }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品类目" prop="categoryName" width="120" />
        <el-table-column label="价格" width="120">
          <template #default="{ row }">
            <span class="price">¥{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="库存" prop="stock" width="100" />
        <el-table-column label="销量" prop="sales" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="团购" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.isGroupBuying" type="warning" effect="plain">
              <el-icon><Shop /></el-icon>
              团购
            </el-tag>
            <span v-else class="normal-text">-</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" prop="sort" width="80" />
        <el-table-column label="创建时间" prop="createTime" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="primary" link @click="handleCopy(row)">复制</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const loading = ref(false)
const searchKeyword = ref('')
const filterStatus = ref('')
const filterCategory = ref('')
const filterGroupBuying = ref('')
const selectedProducts = ref<any[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const productList = ref([
  {
    id: 1,
    name: '新疆阿克苏冰糖心苹果',
    subtitle: '正宗新疆产地，直采直发',
    mainImage: '',
    categoryName: '水果生鲜',
    price: 68.00,
    stock: 500,
    sales: 1200,
    status: 1,
    isGroupBuying: true,
    sort: 10,
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: 2,
    name: '五常大米稻花香2号',
    subtitle: '东北优质大米，口感香糯',
    mainImage: '',
    categoryName: '粮油调味',
    price: 59.90,
    stock: 0,
    sales: 3500,
    status: 2,
    isGroupBuying: false,
    sort: 8,
    createTime: '2024-01-10 14:20:00'
  },
  {
    id: 3,
    name: '农夫山泉550ml*24瓶',
    subtitle: '天然弱碱性水',
    mainImage: '',
    categoryName: '酒水饮料',
    price: 35.00,
    stock: 200,
    sales: 800,
    status: 1,
    isGroupBuying: true,
    sort: 5,
    createTime: '2024-01-08 09:15:00'
  }
])

const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    1: 'success',
    0: 'info',
    2: 'warning'
  }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    1: '上架',
    0: '下架',
    2: '售罄'
  }
  return texts[status] || '未知'
}

const handleSearch = () => {
  pagination.page = 1
  loadProductList()
}

const handleReset = () => {
  searchKeyword.value = ''
  filterStatus.value = ''
  filterCategory.value = ''
  filterGroupBuying.value = ''
  handleSearch()
}

const handleSelectionChange = (selection: any[]) => {
  selectedProducts.value = selection
}

const handlePublish = () => {
  router.push('/product/publish')
}

const handleEdit = (row: any) => {
  router.push(`/product/edit/${row.id}`)
}

const handleCopy = (row: any) => {
  router.push(`/product/publish?copyId=${row.id}`)
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除商品"${row.name}"吗？删除后不可恢复。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    ElMessage.success('删除成功')
    loadProductList()
  } catch {
    // 用户取消
  }
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadProductList()
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
  loadProductList()
}

const loadProductList = () => {
  loading.value = true
  setTimeout(() => {
    pagination.total = 3
    loading.value = false
  }, 500)
}

onMounted(() => {
  loadProductList()
})
</script>

<style lang="scss" scoped>
.product-list-container {
  .filter-card {
    margin-bottom: 16px;

    .filter-header {
      display: flex;
      gap: 12px;
      align-items: center;
    }
  }

  .table-card {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .product-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .product-image-placeholder {
        width: 60px;
        height: 60px;
        border-radius: 4px;
        background: #f5f7fa;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        .el-icon {
          font-size: 24px;
          color: #909399;
        }
      }

      .product-detail {
        .product-name {
          font-size: 14px;
          color: #303133;
          margin-bottom: 4px;
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .product-subtitle {
          font-size: 12px;
          color: #909399;
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }

    .price {
      color: #f56c6c;
      font-weight: 500;
    }

    .normal-text {
      color: #c0c4cc;
    }

    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>
