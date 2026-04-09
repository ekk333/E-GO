<template>
  <div class="merchant-apply-container">
    <el-card>
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="商家名称">
            <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="联系人">
            <el-input v-model="searchForm.contactName" placeholder="请输入联系人" clearable />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="searchForm.phone" placeholder="请输入手机号" clearable />
          </el-form-item>
          <el-form-item label="审核状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="待审核" :value="0" />
              <el-option label="已通过" :value="1" />
              <el-option label="已驳回" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
            <el-button type="success" @click="handleExport">导出 Excel</el-button>
            <el-button type="warning" @click="handleAdd">+ 添加商户</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="contactName" label="联系人" width="100" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="applyTime" label="入驻时间" width="160" />
        <el-table-column prop="materials" label="资质材料" min-width="200">
          <template #default="{ row }">
            <el-tag v-for="(material, index) in row.materials" :key="index" size="small" style="margin-right: 5px">
              {{ material }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">详情</el-button>
            <el-button link type="success" @click="handleAudit(row)" v-if="row.status === 0">审核</el-button>
            <el-button link type="danger" @click="handleFreeze(row)" v-if="row.status === 1">
              {{ row.frozen ? '解封' : '冻结' }}
            </el-button>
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="商家入驻详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商家名称">{{ currentRow.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentRow.contactName }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentRow.phone }}</el-descriptions-item>
        <el-descriptions-item label="入驻时间">{{ currentRow.applyTime }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag :type="getStatusType(currentRow.status)">
            {{ getStatusText(currentRow.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="资质材料" :span="2">
          <div v-for="(material, index) in currentRow.materials" :key="index" style="margin-bottom: 10px">
            <el-link type="primary" @click="handleViewMaterial(material)">{{ material }}</el-link>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="驳回原因" :span="2" v-if="currentRow.rejectReason">
          {{ currentRow.rejectReason }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditVisible" title="入驻审核" width="500px">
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
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAuditConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const auditVisible = ref(false)
const currentRow = ref<any>({})

const searchForm = reactive({
  merchantName: '',
  contactName: '',
  phone: '',
  status: null
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const tableData = ref([
  {
    id: 1,
    merchantName: '某某社区超市',
    contactName: '张三',
    phone: '13800138000',
    applyTime: '2024-01-15 10:30:00',
    materials: ['营业执照', '法人身份证', '社区资质'],
    status: 0,
    frozen: false
  },
  {
    id: 2,
    merchantName: '便利小店',
    contactName: '李四',
    phone: '13900139000',
    applyTime: '2024-01-14 14:20:00',
    materials: ['营业执照', '法人身份证'],
    status: 1,
    frozen: false
  },
  {
    id: 3,
    merchantName: '生鲜果蔬店',
    contactName: '王五',
    phone: '13700137000',
    applyTime: '2024-01-13 09:15:00',
    materials: ['营业执照', '食品经营许可证'],
    status: 2,
    rejectReason: '营业执照照片不清晰',
    frozen: false
  }
])

const auditForm = reactive({
  result: 1,
  reason: ''
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  searchForm.merchantName = ''
  searchForm.contactName = ''
  searchForm.phone = ''
  searchForm.status = null
  handleSearch()
}

const handleExport = () => {
  ElMessage.success('正在导出 Excel...')
}

const handleAdd = () => {
  router.push('/merchant/add')
}

const handleView = (row: any) => {
  currentRow.value = { ...row }
  detailVisible.value = true
}

const handleAudit = (row: any) => {
  currentRow.value = { ...row }
  auditForm.result = 1
  auditForm.reason = ''
  auditVisible.value = true
}

const handleAuditConfirm = () => {
  if (auditForm.result === 2 && !auditForm.reason) {
    ElMessage.warning('请填写驳回原因')
    return
  }
  
  auditVisible.value = false
  ElMessage.success(auditForm.result === 1 ? '审核通过' : '已驳回')
}

const handleFreeze = (row: any) => {
  const action = row.frozen ? '解封' : '冻结'
  ElMessageBox.confirm(`确定要${action}该商家账号吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.frozen = !row.frozen
    ElMessage.success(`${action}成功`)
  })
}

const handleViewMaterial = (material: string) => {
  ElMessage.info(`查看${material}图片`)
}

const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

const getStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'success', 2: 'danger' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: any = { 0: '待审核', 1: '已通过', 2: '已驳回' }
  return texts[status] || '未知'
}

onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.merchant-apply-container {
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
