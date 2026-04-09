<template>
  <div class="merchant-category-container">
    <el-card>
      <div class="category-header">
        <div class="header-left">
          <h3>商家分类管理</h3>
          <p class="description">管理商家的商品分类，支持添加、编辑、删除和状态管理</p>
        </div>
        <el-button type="primary" @click="handleAddCategory">
          <el-icon><Plus /></el-icon>
          新增分类
        </el-button>
      </div>

      <!-- 搜索区域 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="分类名称">
            <el-input v-model="searchForm.categoryName" placeholder="请输入分类名称" clearable />
          </el-form-item>
          <el-form-item label="分类状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="排序方式">
            <el-select v-model="searchForm.sortBy" placeholder="请选择排序" clearable>
              <el-option label="创建时间" :value="'createTime'" />
              <el-option label="排序值" :value="'sort'" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 分类列表 -->
      <el-table 
        :data="filteredCategories" 
        v-loading="loading" 
        border 
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="分类名称" min-width="150" />
        <el-table-column prop="parentName" label="父分类" min-width="150">
          <template #default="{ row }">
            <span>{{ row.parentName || '无' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="100" align="center" />
        <el-table-column prop="productCount" label="商品数量" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch 
              v-model="row.status" 
              :active-value="1" 
              :inactive-value="0" 
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEditCategory(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteCategory(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页控件 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="filteredCategories.length"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑分类对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="categoryForm" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="父分类" prop="parentId">
          <el-select v-model="categoryForm.parentId" placeholder="请选择父分类" style="width: 100%">
            <el-option label="无（一级分类）" :value="0" />
            <el-option 
              v-for="category in parentCategoryOptions" 
              :key="category.id" 
              :label="category.name" 
              :value="category.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="categoryForm.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="categoryForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveCategory">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useCategoryStore } from '@/composables/useCategoryStore'

const { 
  categories, 
  flattenedCategories, 
  parentCategoryOptions, 
  addCategory, 
  updateCategory, 
  deleteCategory, 
  toggleCategoryStatus 
} = useCategoryStore()

interface Category {
  id: number
  name: string
  parentId: number
  parentName?: string
  sort: number
  status: number
  productCount: number
  createTime: string
  children?: Category[]
}

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref<any>(null)
const currentCategory = ref<Category | null>(null)

// 搜索表单
const searchForm = reactive({
  categoryName: '',
  status: null as number | null,
  sortBy: 'createTime'
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 10
})

// 分类表单
const categoryForm = reactive({
  id: 0,
  name: '',
  parentId: 0,
  sort: 0,
  status: 1
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 50, message: '分类名称长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', min: 0, max: 999, message: '排序值在 0-999 之间', trigger: 'blur' }
  ]
}

// 过滤后的分类数据
const filteredCategories = computed(() => {
  let result = [...flattenedCategories.value]
  
  // 按分类名称过滤
  if (searchForm.categoryName) {
    result = result.filter(cat => 
      cat.name.toLowerCase().includes(searchForm.categoryName.toLowerCase())
    )
  }
  
  // 按状态过滤
  if (searchForm.status !== null) {
    result = result.filter(cat => cat.status === searchForm.status)
  }
  
  // 排序
  if (searchForm.sortBy) {
    result.sort((a, b) => {
      if (searchForm.sortBy === 'createTime') {
        return new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
      } else if (searchForm.sortBy === 'sort') {
        return a.sort - b.sort
      }
      return 0
    })
  }
  
  // 分页
  const start = (pagination.page - 1) * pagination.size
  const end = start + pagination.size
  return result.slice(start, end)
})

// 处理搜索
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

// 处理重置
const handleReset = () => {
  searchForm.categoryName = ''
  searchForm.status = null
  searchForm.sortBy = 'createTime'
  pagination.page = 1
  handleSearch()
}

// 处理分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  handleSearch()
}

// 处理页码变化
const handlePageChange = (page: number) => {
  pagination.page = page
  handleSearch()
}

// 处理新增分类
const handleAddCategory = () => {
  dialogTitle.value = '新增分类'
  currentCategory.value = null
  Object.assign(categoryForm, {
    id: 0,
    name: '',
    parentId: 0,
    sort: 0,
    status: 1
  })
  dialogVisible.value = true
}

// 处理编辑分类
const handleEditCategory = (row: Category) => {
  dialogTitle.value = '编辑分类'
  currentCategory.value = { ...row }
  Object.assign(categoryForm, {
    id: row.id,
    name: row.name,
    parentId: row.parentId,
    sort: row.sort,
    status: row.status
  })
  dialogVisible.value = true
}

// 处理保存分类
const handleSaveCategory = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        loading.value = true
        
        // 模拟 API 调用
        // const response = await post('/api/category/save', categoryForm)
        
        if (categoryForm.id) {
          // 编辑模式
          updateCategory(categoryForm.id, {
            name: categoryForm.name,
            parentId: categoryForm.parentId,
            sort: categoryForm.sort,
            status: categoryForm.status
          })
        } else {
          // 新增模式
          addCategory({
            name: categoryForm.name,
            parentId: categoryForm.parentId,
            sort: categoryForm.sort,
            status: categoryForm.status
          })
        }
        
        dialogVisible.value = false
        ElMessage.success(categoryForm.id ? '修改成功' : '添加成功')
      } catch (error) {
        ElMessage.error('保存失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

// 处理删除分类
const handleDeleteCategory = (row: Category) => {
  ElMessageBox.confirm(`确定要删除分类"${row.name}"吗？该分类下的商品将变为未分类状态。`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    try {
      loading.value = true
      
      // 模拟 API 调用
      // const response = await delete(`/api/category/${row.id}`)
      
      deleteCategory(row.id)
      
      ElMessage.success('删除成功')
    } catch (error) {
      ElMessage.error('删除失败，请稍后重试')
    } finally {
      loading.value = false
    }
  })
}

// 处理状态切换
const handleStatusChange = (row: Category) => {
  const action = row.status === 1 ? '启用' : '禁用'
  
  try {
    // 模拟 API 调用
    // const response = await put(`/api/category/${row.id}/status`, { status: row.status })
    
    toggleCategoryStatus(row.id, row.status)
    ElMessage.success(`${action}成功`)
  } catch (error) {
    // 恢复原状态
    row.status = row.status === 1 ? 0 : 1
    ElMessage.error(`${action}失败，请稍后重试`)
  }
}

// 组件挂载时初始化
onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.merchant-category-container {
  .category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #ebeef5;

    .header-left {
      h3 {
        margin: 0 0 5px 0;
        font-size: 18px;
        font-weight: bold;
        color: #303133;
      }

      .description {
        margin: 0;
        font-size: 14px;
        color: #909399;
      }
    }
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

@media screen and (max-width: 768px) {
  .merchant-category-container {
    .category-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .search-bar {
      :deep(.el-form-item) {
        margin-bottom: 10px;
      }
    }
  }
}
</style>
