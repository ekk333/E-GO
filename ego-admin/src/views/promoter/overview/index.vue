<template>
  <div class="promoter-management-container">
    <el-card>
      <div class="section-header">
        <span>团长总览</span>
        <el-button type="primary" @click="handleExportPromoter">导出团长数据</el-button>
        <el-button type="warning" @click="handleBatchAudit">批量审核</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="promoterSearchForm">
          <el-form-item label="团长姓名">
            <el-input v-model="promoterSearchForm.name" placeholder="请输入团长姓名" clearable />
          </el-form-item>
          <el-form-item label="账号状态">
            <el-select v-model="promoterSearchForm.status" placeholder="请选择账号状态" clearable>
              <el-option label="正常" :value="1" />
              <el-option label="待审核" :value="0" />
              <el-option label="冻结" :value="2" />
              <el-option label="清退" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="promoterSearchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearchPromoter">查询</el-button>
            <el-button @click="handleResetPromoter">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="promoterList" v-loading="promoterLoading" border stripe @selection-change="handlePromoterSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="团长姓名" width="120" />
        <el-table-column prop="phone" label="手机号" width="150" />
        <el-table-column prop="status" label="账号状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getPromoterStatusType(row.status)">
              {{ getPromoterStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="推广订单量" width="120" />
        <el-table-column prop="totalAmount" label="推广成交额" width="120" />
        <el-table-column prop="totalCommission" label="累计佣金" width="120" />
        <el-table-column prop="availableCommission" label="可提现佣金" width="120" />
        <el-table-column prop="createTime" label="注册时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewPromoter(row)">查看</el-button>
            <el-button link type="success" @click="handleAuditPromoter(row)" v-if="row.status === 0">审核</el-button>
            <el-button link type="warning" @click="handleFreezePromoter(row)" v-if="row.status === 1">冻结</el-button>
            <el-button link type="danger" @click="handleExpelPromoter(row)" v-if="row.status === 1">清退</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="promoterPagination.page"
          v-model:page-size="promoterPagination.size"
          :total="promoterPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePromoterSizeChange"
          @current-change="handlePromoterPageChange"
        />
      </div>
    </el-card>

    <!-- 团长详情对话框 -->
    <el-dialog v-model="promoterDetailDialogVisible" title="团长详情" width="800px">
      <el-form :model="promoterDetailForm" label-width="120px">
        <el-form-item label="团长姓名">
          <el-input v-model="promoterDetailForm.name" disabled />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="promoterDetailForm.phone" disabled />
        </el-form-item>
        <el-form-item label="账号状态">
          <el-input :value="getPromoterStatusText(promoterDetailForm.status)" disabled />
        </el-form-item>
        <el-form-item label="推广订单量">
          <el-input v-model="promoterDetailForm.orderCount" disabled />
        </el-form-item>
        <el-form-item label="推广成交额">
          <el-input v-model="promoterDetailForm.totalAmount" disabled />
        </el-form-item>
        <el-form-item label="累计佣金">
          <el-input v-model="promoterDetailForm.totalCommission" disabled />
        </el-form-item>
        <el-form-item label="可提现佣金">
          <el-input v-model="promoterDetailForm.availableCommission" disabled />
        </el-form-item>
        <el-form-item label="注册时间">
          <el-input v-model="promoterDetailForm.createTime" disabled />
        </el-form-item>
        <el-form-item label="违规记录">
          <el-table :data="promoterDetailForm.violations" border style="width: 100%">
            <el-table-column prop="violationType" label="违规类型" width="120" />
            <el-table-column prop="violationReason" label="违规原因" min-width="200" />
            <el-table-column prop="penaltyAmount" label="扣罚金额" width="100" />
            <el-table-column prop="createTime" label="违规时间" width="180" />
          </el-table>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="promoterDetailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 团长审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="团长审核" width="600px">
      <el-form :model="auditForm" label-width="120px">
        <el-form-item label="团长姓名">
          <el-input v-model="auditForm.name" disabled />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="auditForm.phone" disabled />
        </el-form-item>
        <el-form-item label="审核结果" required>
          <el-radio-group v-model="auditForm.result">
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="2">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input v-model="auditForm.remark" type="textarea" :rows="4" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveAudit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const promoterDetailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedPromoters = ref<any[]>([])

// 团长总览相关
const promoterSearchForm = reactive({
  name: '',
  status: null,
  timeRange: []
})

const promoterPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const promoterList = ref([
  {
    id: 1,
    name: '团长1',
    phone: '13800138001',
    status: 1,
    orderCount: 100,
    totalAmount: 10000,
    totalCommission: 1000,
    availableCommission: 800,
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    name: '团长2',
    phone: '13800138002',
    status: 0,
    orderCount: 0,
    totalAmount: 0,
    totalCommission: 0,
    availableCommission: 0,
    createTime: '2026-03-29 16:00:00'
  },
  {
    id: 3,
    name: '团长3',
    phone: '13800138003',
    status: 2,
    orderCount: 50,
    totalAmount: 5000,
    totalCommission: 500,
    availableCommission: 300,
    createTime: '2026-03-28 14:00:00'
  }
])

const promoterLoading = ref(false)

const promoterDetailForm = reactive({
  id: 0,
  name: '',
  phone: '',
  status: 0,
  orderCount: 0,
  totalAmount: 0,
  totalCommission: 0,
  availableCommission: 0,
  createTime: '',
  violations: []
})

// 审核相关
const auditForm = reactive({
  id: 0,
  name: '',
  phone: '',
  result: 1,
  remark: ''
})

// 团长总览相关方法
const handleSearchPromoter = () => {
  promoterLoading.value = true
  setTimeout(() => {
    promoterLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetPromoter = () => {
  promoterSearchForm.name = ''
  promoterSearchForm.status = null
  promoterSearchForm.timeRange = []
  handleSearchPromoter()
}

const handlePromoterSizeChange = () => {
  handleSearchPromoter()
}

const handlePromoterPageChange = () => {
  handleSearchPromoter()
}

const handlePromoterSelectionChange = (rows: any[]) => {
  selectedPromoters.value = rows
}

const handleExportPromoter = () => {
  ElMessage.success('团长数据导出成功')
}

const handleBatchAudit = () => {
  if (selectedPromoters.value.length === 0) {
    ElMessage.warning('请选择要审核的团长')
    return
  }
  ElMessage.success('批量审核成功')
}

const handleViewPromoter = (row: any) => {
  Object.assign(promoterDetailForm, {
    ...row,
    violations: [
      { violationType: '恶意推广', violationReason: '违规推广', penaltyAmount: 100, createTime: '2026-03-30 10:00:00' }
    ]
  })
  promoterDetailDialogVisible.value = true
}

const handleAuditPromoter = (row: any) => {
  Object.assign(auditForm, {
    id: row.id,
    name: row.name,
    phone: row.phone,
    result: 1,
    remark: ''
  })
  auditDialogVisible.value = true
}

const handleFreezePromoter = (row: any) => {
  ElMessageBox.confirm('确定要冻结该团长账号吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('团长账号已冻结')
  })
}

const handleExpelPromoter = (row: any) => {
  ElMessageBox.confirm('确定要清退该团长吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('团长已清退')
  })
}

const getPromoterStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'success', 2: 'info', 3: 'danger' }
  return types[status] || 'info'
}

const getPromoterStatusText = (status: number) => {
  const texts: any = { 0: '待审核', 1: '正常', 2: '冻结', 3: '清退' }
  return texts[status] || '未知'
}

// 审核相关方法
const handleSaveAudit = () => {
  if (!auditForm.remark) {
    ElMessage.warning('请输入审核意见')
    return
  }
  auditDialogVisible.value = false
  ElMessage.success(auditForm.result === 1 ? '审核通过' : '审核拒绝')
}

onMounted(() => {
  handleSearchPromoter()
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