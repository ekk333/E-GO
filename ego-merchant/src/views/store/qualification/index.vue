<template>
  <div class="store-qualification-container">
    <el-card class="table-card">
      <template #header>
        <span>资质证书</span>
        <el-button type="primary" size="small" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          添加资质
        </el-button>
      </template>
      <el-table :data="qualificationList" border stripe>
        <el-table-column prop="name" label="资质名称" min-width="150" />
        <el-table-column prop="type" label="类型" width="120" align="center" />
        <el-table-column label="有效期" width="200">
          <template #default="{ row }">
            <span>{{ row.startDate }} 至 {{ row.endDate }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'valid' ? 'success' : 'danger'" size="small">
              {{ row.status === 'valid' ? '有效' : '失效' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="附件" width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="资质名称">
          <el-input v-model="form.name" placeholder="请输入资质名称" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="form.type" placeholder="请选择类型" style="width: 200px">
            <el-option label="营业执照" value="license" />
            <el-option label="食品经营许可证" value="food" />
            <el-option label="法人身份证" value="idcard" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker
            v-model="form.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="资质附件">
          <el-upload action="#" :auto-upload="false">
            <el-button type="primary" size="small">上传文件</el-button>
          </el-upload>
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
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

interface Qualification {
  id: number
  name: string
  type: string
  startDate: string
  endDate: string
  status: string
}

const qualificationList = ref<Qualification[]>([
  { id: 1, name: '营业执照', type: '营业执照', startDate: '2023-01-01', endDate: '2028-01-01', status: 'valid' },
  { id: 2, name: '食品经营许可证', type: '食品经营许可证', startDate: '2023-06-01', endDate: '2026-06-01', status: 'valid' },
  { id: 3, name: '法人身份证', type: '身份证', startDate: '2023-01-01', endDate: '2033-01-01', status: 'valid' }
])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const editingId = ref<number | null>(null)

const form = reactive({
  name: '',
  type: '',
  dateRange: [] as string[]
})

const handleAdd = () => {
  dialogTitle.value = '添加资质'
  editingId.value = null
  form.name = ''
  form.type = ''
  form.dateRange = []
  dialogVisible.value = true
}

const handleEdit = (row: Qualification) => {
  dialogTitle.value = '编辑资质'
  editingId.value = row.id
  form.name = row.name
  form.type = row.type
  form.dateRange = [row.startDate, row.endDate]
  dialogVisible.value = true
}

const submitForm = () => {
  ElMessage.success('保存成功')
  dialogVisible.value = false
}

const handleDelete = (row: Qualification) => {
  ElMessageBox.confirm('确定要删除该资质吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    qualificationList.value = qualificationList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleView = (row: Qualification) => {
  ElMessage.info('查看资质功能')
}
</script>

<style scoped lang="scss">
.store-qualification-container {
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
