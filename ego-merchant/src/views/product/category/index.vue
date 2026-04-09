<template>
  <div class="product-category-container">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>商品分类</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增分类
          </el-button>
        </div>
      </template>

      <el-table :data="categoryList" row-key="id" default-expand-all border stripe>
        <el-table-column prop="name" label="分类名称" min-width="150" />
        <el-table-column prop="icon" label="图标" width="80" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.icon" size="20">
              <component :is="row.icon" />
            </el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="100" align="center" />
        <el-table-column prop="productCount" label="商品数量" width="100" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" @change="handleToggle(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="success" link size="small" @click="handleAddChild(row)" v-if="row.level < 2">添加子分类</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="上级分类" v-if="form.parentId">
          <el-input v-model="parentName" disabled />
        </el-form-item>
        <el-form-item label="分类名称">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.isActive" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useCategoryStore } from '@/store/modules/category'

interface CategoryItem {
  id: number
  name: string
  parentId: number | null
  icon?: string
  sort: number
  productCount: number
  isActive: number
  level: number
  children?: CategoryItem[]
}

const categoryStore = useCategoryStore()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const parentName = ref('')
const editingId = ref<number | null>(null)

const form = reactive({
  parentId: null as number | null,
  name: '',
  sort: 0,
  isActive: 1
})

const categoryList = computed(() => categoryStore.categoryList)

const handleAdd = () => {
  dialogTitle.value = '新增分类'
  editingId.value = null
  form.parentId = null
  form.name = ''
  form.sort = 0
  form.isActive = 1
  parentName.value = ''
  dialogVisible.value = true
}

const handleAddChild = (row: CategoryItem) => {
  dialogTitle.value = '添加子分类'
  editingId.value = null
  form.parentId = row.id
  form.name = ''
  form.sort = 0
  form.isActive = 1
  parentName.value = row.name
  dialogVisible.value = true
}

const handleEdit = (row: CategoryItem) => {
  dialogTitle.value = '编辑分类'
  editingId.value = row.id
  form.parentId = row.parentId
  form.name = row.name
  form.sort = row.sort
  form.isActive = row.isActive
  parentName.value = ''
  dialogVisible.value = true
}

const submitForm = () => {
  if (!form.name) {
    ElMessage.warning('请输入分类名称')
    return
  }

  if (editingId.value) {
    categoryStore.updateCategory(editingId.value, {
      name: form.name,
      sort: form.sort,
      isActive: form.isActive
    })
    ElMessage.success('更新成功')
  } else {
    categoryStore.addCategory(form.parentId, {
      name: form.name,
      sort: form.sort,
      isActive: form.isActive
    })
    ElMessage.success('添加成功')
  }

  dialogVisible.value = false
}

const handleToggle = (row: CategoryItem) => {
  const action = row.isActive === 1 ? '启用' : '停用'
  ElMessage.success(`${action}成功`)
}

const handleDelete = (row: CategoryItem) => {
  ElMessageBox.confirm('确定要删除该分类吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    categoryStore.deleteCategory(row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.product-category-container {
  padding: 20px;
}

.table-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
