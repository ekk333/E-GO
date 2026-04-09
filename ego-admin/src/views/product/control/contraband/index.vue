<template>
  <div class="product-control-container">
    <el-card>
      <div class="section-header">
        <span>违禁品清单</span>
        <el-button type="primary" @click="handleAddContraband">添加违禁品</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="contrabandSearchForm">
          <el-form-item label="违禁品名称">
            <el-input v-model="contrabandSearchForm.name" placeholder="请输入违禁品名称" clearable />
          </el-form-item>
          <el-form-item label="违禁类型">
            <el-select v-model="contrabandSearchForm.type" placeholder="请选择违禁类型" clearable>
              <el-option label="毒品" :value="1" />
              <el-option label="武器" :value="2" />
              <el-option label="黄色" :value="3" />
              <el-option label="假冒伪劣" :value="4" />
              <el-option label="其他" :value="5" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearchContraband">查询</el-button>
            <el-button @click="handleResetContraband">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="contrabandList" v-loading="contrabandLoading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="违禁品名称" min-width="150" />
        <el-table-column prop="type" label="违禁类型" width="120">
          <template #default="{ row }">
            <el-tag>
              {{ getContrabandTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="createTime" label="添加时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEditContraband(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteContraband(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="contrabandPagination.page"
          v-model:page-size="contrabandPagination.size"
          :total="contrabandPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleContrabandSizeChange"
          @current-change="handleContrabandPageChange"
        />
      </div>
    </el-card>

    <!-- 违禁品编辑对话框 -->
    <el-dialog v-model="contrabandDialogVisible" :title="contrabandDialogTitle" width="600px">
      <el-form :model="contrabandForm" label-width="120px">
        <el-form-item label="违禁品名称" required>
          <el-input v-model="contrabandForm.name" placeholder="请输入违禁品名称" />
        </el-form-item>
        <el-form-item label="违禁类型" required>
          <el-select v-model="contrabandForm.type" placeholder="请选择违禁类型" style="width: 100%">
            <el-option label="毒品" :value="1" />
            <el-option label="武器" :value="2" />
            <el-option label="黄色" :value="3" />
            <el-option label="假冒伪劣" :value="4" />
            <el-option label="其他" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="contrabandForm.description" type="textarea" :rows="4" placeholder="请输入违禁品描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="contrabandDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveContraband">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const contrabandDialogVisible = ref(false)

// 违禁品相关
const contrabandSearchForm = reactive({
  name: '',
  type: null
})

const contrabandPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const contrabandForm = reactive({
  id: 0,
  name: '',
  type: 1,
  description: ''
})

const contrabandList = ref([
  {
    id: 1,
    name: '毒品',
    type: 1,
    description: '各类毒品及相关物品',
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    name: '枪支',
    type: 2,
    description: '各类枪支及仿真武器',
    createTime: '2026-03-30 09:30:00'
  },
  {
    id: 3,
    name: '黄色出版物',
    type: 3,
    description: '含有色情内容的出版物',
    createTime: '2026-03-29 16:00:00'
  }
])

const contrabandLoading = ref(false)
const contrabandDialogTitle = ref('添加违禁品')

// 违禁品相关方法
const handleSearchContraband = () => {
  contrabandLoading.value = true
  setTimeout(() => {
    contrabandLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetContraband = () => {
  contrabandSearchForm.name = ''
  contrabandSearchForm.type = null
  handleSearchContraband()
}

const handleContrabandSizeChange = () => {
  handleSearchContraband()
}

const handleContrabandPageChange = () => {
  handleSearchContraband()
}

const handleAddContraband = () => {
  Object.assign(contrabandForm, { id: 0, name: '', type: 1, description: '' })
  contrabandDialogTitle.value = '添加违禁品'
  contrabandDialogVisible.value = true
}

const handleEditContraband = (row: any) => {
  Object.assign(contrabandForm, { ...row })
  contrabandDialogTitle.value = '编辑违禁品'
  contrabandDialogVisible.value = true
}

const handleDeleteContraband = (id: number) => {
  ElMessageBox.confirm('确定要删除该违禁品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleSaveContraband = () => {
  if (!contrabandForm.name) {
    ElMessage.warning('请输入违禁品名称')
    return
  }
  contrabandDialogVisible.value = false
  ElMessage.success('保存成功')
}

const getContrabandTypeText = (type: number) => {
  const types: any = { 1: '毒品', 2: '武器', 3: '黄色', 4: '假冒伪劣', 5: '其他' }
  return types[type] || '未知'
}

onMounted(() => {
  handleSearchContraband()
})
</script>

<style lang="scss" scoped>
.product-control-container {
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
}
</style>