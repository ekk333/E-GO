<template>
  <div class="promoter-management-container">
    <el-card>
      <div class="section-header">
        <span>团长违规处理</span>
        <el-button type="primary" @click="handleExportViolation">导出违规记录</el-button>
        <el-button type="success" @click="handleAutoProcessViolation">自动处理违规</el-button>
        <el-button type="warning" @click="handleBatchProcessViolation">批量处理</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="violationSearchForm">
          <el-form-item label="团长姓名">
            <el-input v-model="violationSearchForm.promoterName" placeholder="请输入团长姓名" clearable />
          </el-form-item>
          <el-form-item label="违规类型">
            <el-select v-model="violationSearchForm.violationType" placeholder="请选择违规类型" clearable>
              <el-option label="恶意推广" :value="1" />
              <el-option label="刷单" :value="2" />
              <el-option label="虚假宣传" :value="3" />
              <el-option label="其他" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="处理状态">
            <el-select v-model="violationSearchForm.status" placeholder="请选择处理状态" clearable>
              <el-option label="待处理" :value="0" />
              <el-option label="已处理" :value="1" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="violationSearchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearchViolation">查询</el-button>
            <el-button @click="handleResetViolation">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="violationList" v-loading="violationLoading" border stripe @selection-change="handleViolationSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="promoterName" label="团长姓名" width="120" />
        <el-table-column prop="violationType" label="违规类型" width="120">
          <template #default="{ row }">
            <el-tag type="danger">
              {{ getViolationTypeText(row.violationType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="violationReason" label="违规原因" min-width="200" />
        <el-table-column prop="penaltyAmount" label="扣罚金额" width="100" />
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">
              {{ row.status === 1 ? '已处理' : '待处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="违规时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewViolation(row)">查看</el-button>
            <el-button link type="warning" @click="handleHandleViolation(row)" v-if="row.status === 0">处理</el-button>
            <el-button link type="info" @click="handleReProcessViolation(row)" v-if="row.status === 1">重新处理</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="violationPagination.page"
          v-model:page-size="violationPagination.size"
          :total="violationPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleViolationSizeChange"
          @current-change="handleViolationPageChange"
        />
      </div>
    </el-card>

    <!-- 违规处理对话框 -->
    <el-dialog v-model="violationDialogVisible" title="违规处理" width="600px">
      <el-form :model="violationForm" label-width="120px">
        <el-form-item label="团长姓名">
          <el-input v-model="violationForm.promoterName" disabled />
        </el-form-item>
        <el-form-item label="违规类型">
          <el-input :value="getViolationTypeText(violationForm.violationType)" disabled />
        </el-form-item>
        <el-form-item label="违规原因">
          <el-input v-model="violationForm.violationReason" disabled />
        </el-form-item>
        <el-form-item label="扣罚金额">
          <el-input-number v-model="violationForm.penaltyAmount" :min="0" placeholder="请输入扣罚金额" style="width: 200px" />
          <span style="margin-left: 10px">元</span>
        </el-form-item>
        <el-form-item label="处理措施">
          <el-checkbox-group v-model="violationForm.penalties">
            <el-checkbox label="1">扣除佣金</el-checkbox>
            <el-checkbox label="2">冻结账号</el-checkbox>
            <el-checkbox label="3">清退账号</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="处理意见">
          <el-input v-model="violationForm.remark" type="textarea" :rows="4" placeholder="请输入处理意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="violationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveViolation">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const violationDialogVisible = ref(false)
const selectedViolations = ref<any[]>([])

// 团长违规处理相关
const violationSearchForm = reactive({
  promoterName: '',
  violationType: null,
  status: null,
  timeRange: []
})

const violationPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const violationList = ref([
  {
    id: 1,
    promoterName: '团长1',
    violationType: 1,
    violationReason: '恶意推广',
    penaltyAmount: 100,
    status: 1,
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    promoterName: '团长3',
    violationType: 2,
    violationReason: '刷单',
    penaltyAmount: 200,
    status: 0,
    createTime: '2026-03-29 16:00:00'
  }
])

const violationLoading = ref(false)

const violationForm = reactive({
  id: 0,
  promoterName: '',
  violationType: 1,
  violationReason: '',
  penaltyAmount: 0,
  penalties: [] as string[],
  remark: ''
})

// 团长违规处理相关方法
const handleSearchViolation = () => {
  violationLoading.value = true
  setTimeout(() => {
    violationLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetViolation = () => {
  violationSearchForm.promoterName = ''
  violationSearchForm.violationType = null
  violationSearchForm.timeRange = []
  handleSearchViolation()
}

const handleViolationSizeChange = () => {
  handleSearchViolation()
}

const handleViolationPageChange = () => {
  handleSearchViolation()
}

const handleViolationSelectionChange = (rows: any[]) => {
  selectedViolations.value = rows
}

const handleExportViolation = () => {
  ElMessage.success('违规记录导出成功')
}

const handleViewViolation = (row: any) => {
  ElMessage.info('查看违规详情')
}

const handleHandleViolation = (row: any) => {
  Object.assign(violationForm, {
    ...row,
    penalties: ['1']
  })
  violationDialogVisible.value = true
}

const handleReProcessViolation = (row: any) => {
  Object.assign(violationForm, {
    ...row,
    penalties: ['1']
  })
  violationDialogVisible.value = true
}

const handleSaveViolation = () => {
  if (!violationForm.remark) {
    ElMessage.warning('请输入处理意见')
    return
  }
  violationDialogVisible.value = false
  ElMessage.success('违规处理成功')
}

const handleAutoProcessViolation = () => {
  ElMessageBox.confirm('确定要自动处理所有待处理的违规记录吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('自动处理违规成功')
  })
}

const handleBatchProcessViolation = () => {
  if (selectedViolations.value.length === 0) {
    ElMessage.warning('请选择要处理的违规记录')
    return
  }
  ElMessageBox.confirm('确定要批量处理选中的违规记录吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('批量处理成功')
  })
}

const getViolationTypeText = (type: number) => {
  const types: any = { 1: '恶意推广', 2: '刷单', 3: '虚假宣传', 4: '其他' }
  return types[type] || '未知'
}

onMounted(() => {
  handleSearchViolation()
})
</script>

<style lang="scss" scoped>
.promoter-management-container {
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