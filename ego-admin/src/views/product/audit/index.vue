<template>
  <div class="product-audit-container">
    <el-card>
      <div class="section-header">
        <span>商品审核</span>
        <el-button type="primary" @click="handleBatchAudit">批量审核</el-button>
        <el-button type="success" @click="handleAutoAudit">自动审核</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="商品名称">
            <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable />
          </el-form-item>
          <el-form-item label="商家名称">
            <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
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

      <el-table :data="auditList" v-loading="loading" border stripe @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家名称" width="120" />
        <el-table-column prop="categoryName" label="所属类目" width="120" />
        <el-table-column prop="price" label="价格" width="100" />
        <el-table-column prop="auditStatus" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getAuditStatusType(row.auditStatus)">
              {{ getAuditStatusText(row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitTime" label="提交时间" width="180" />
        <el-table-column prop="promotionEnabled" label="推广状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.promotionEnabled ? 'success' : 'info'">
              {{ row.promotionEnabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewProduct(row)">查看</el-button>
            <el-button link type="success" @click="handlePassAudit(row)" v-if="row.auditStatus === 0">通过</el-button>
            <el-button link type="danger" @click="handleRejectAudit(row)" v-if="row.auditStatus === 0">驳回</el-button>
            <el-button link type="warning" @click="handleBanProduct(row)" v-if="row.auditStatus === 1">封禁</el-button>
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

    <!-- 审核详情对话框 -->
    <el-dialog v-model="auditDialogVisible" :title="auditDialogTitle" width="800px">
      <el-form :model="auditForm" label-width="120px">
        <el-form-item label="商品名称">
          <el-input v-model="auditForm.productName" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="auditForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="所属类目">
          <el-input v-model="auditForm.categoryName" disabled />
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="auditForm.price" disabled />
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input v-model="auditForm.description" type="textarea" :rows="4" disabled />
        </el-form-item>
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="2">驳回</el-radio>
            <el-radio :label="3">封禁</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见" v-if="auditForm.result !== 1">
          <el-input v-model="auditForm.remark" type="textarea" :rows="4" placeholder="请输入审核意见" />
        </el-form-item>
        <el-form-item label="推广状态" v-if="auditForm.result === 1">
          <el-switch v-model="auditForm.promotionEnabled" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAuditConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 自动审核对话框 -->
    <el-dialog v-model="autoAuditDialogVisible" title="自动审核" width="800px">
      <el-form :model="autoAuditForm" label-width="120px">
        <el-form-item label="审核规则">
          <el-tabs v-model="activeRuleTab">
            <el-tab-pane label="基础规则">
              <el-form-item label="价格范围">
                <el-input-number v-model="autoAuditForm.priceMin" :min="0" placeholder="最小值" style="width: 150px" />
                <span style="margin: 0 10px">-</span>
                <el-input-number v-model="autoAuditForm.priceMax" :min="0" placeholder="最大值" style="width: 150px" />
              </el-form-item>
              <el-form-item label="商品描述长度">
                <el-input-number v-model="autoAuditForm.descriptionMinLength" :min="0" placeholder="最小长度" style="width: 150px" />
                <span style="margin: 0 10px">-</span>
                <el-input-number v-model="autoAuditForm.descriptionMaxLength" :min="0" placeholder="最大长度" style="width: 150px" />
              </el-form-item>
              <el-form-item label="商品图片数量">
                <el-input-number v-model="autoAuditForm.imageMinCount" :min="0" placeholder="最少张数" style="width: 150px" />
                <span style="margin: 0 10px">-</span>
                <el-input-number v-model="autoAuditForm.imageMaxCount" :min="0" placeholder="最多张数" style="width: 150px" />
              </el-form-item>
            </el-tab-pane>
            <el-tab-pane label="违禁词规则">
              <el-form-item label="违禁词列表">
                <el-tag v-for="(word, index) in autoAuditForm.forbiddenWords" :key="index" closable @close="removeForbiddenWord(index)" style="margin-right: 5px; margin-bottom: 5px">
                  {{ word }}
                </el-tag>
                <el-input
                  v-model="newForbiddenWord"
                  placeholder="输入违禁词"
                  @keyup.enter="addForbiddenWord"
                  style="width: 200px; margin-left: 10px"
                />
                <el-button type="primary" size="small" @click="addForbiddenWord" style="margin-left: 10px">添加</el-button>
              </el-form-item>
            </el-tab-pane>
            <el-tab-pane label="类目规则">
              <el-form-item label="允许自动审核的类目">
                <el-checkbox-group v-model="autoAuditForm.allowedCategories">
                  <el-checkbox v-for="category in categoryList" :key="category.id" :label="category.id">
                    {{ category.name }}
                  </el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-tab-pane>
          </el-tabs>
        </el-form-item>
        <el-form-item label="处理方式">
          <el-radio-group v-model="autoAuditForm.defaultAction">
            <el-radio :label="1">自动通过</el-radio>
            <el-radio :label="2">自动驳回</el-radio>
            <el-radio :label="3">人工审核</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核范围">
          <el-checkbox v-model="autoAuditForm.includePending">包含待审核商品</el-checkbox>
          <el-checkbox v-model="autoAuditForm.includeRejected">包含已驳回商品</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="autoAuditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleExecuteAutoAudit">执行自动审核</el-button>
      </template>
    </el-dialog>

    <!-- 自动审核日志对话框 -->
    <el-dialog v-model="auditLogDialogVisible" title="自动审核日志" width="800px">
      <el-table :data="auditLogList" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="executeTime" label="执行时间" width="180" />
        <el-table-column prop="totalCount" label="处理商品数" width="100" />
        <el-table-column prop="passCount" label="通过数" width="80" />
        <el-table-column prop="rejectCount" label="驳回数" width="80" />
        <el-table-column prop="manualCount" label="人工审核数" width="100" />
        <el-table-column prop="status" label="执行状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewLogDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="logPagination.page"
          v-model:page-size="logPagination.size"
          :total="logPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleLogSizeChange"
          @current-change="handleLogPageChange"
        />
      </div>
      <template #footer>
        <el-button @click="auditLogDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const auditDialogVisible = ref(false)
const autoAuditDialogVisible = ref(false)
const auditLogDialogVisible = ref(false)
const selectedRows = ref<any[]>([])
const activeRuleTab = ref('basic')
const newForbiddenWord = ref('')

const searchForm = reactive({
  productName: '',
  merchantName: '',
  auditStatus: null
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const logPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const auditForm = reactive({
  id: 0,
  productName: '',
  merchantName: '',
  categoryName: '',
  price: 0,
  description: '',
  result: 1,
  remark: '',
  promotionEnabled: false
})

const autoAuditForm = reactive({
  priceMin: 0,
  priceMax: 999999,
  descriptionMinLength: 10,
  descriptionMaxLength: 5000,
  imageMinCount: 1,
  imageMaxCount: 10,
  forbiddenWords: ['违禁', '违规', '假货'],
  allowedCategories: [1, 2, 3],
  defaultAction: 1,
  includePending: true,
  includeRejected: false
})

const auditList = ref([
  {
    id: 1,
    productName: '测试商品1',
    merchantName: '测试商家1',
    categoryName: '食品生鲜 > 水果',
    price: 19.9,
    auditStatus: 0,
    submitTime: '2026-03-30 10:00:00',
    promotionEnabled: true
  },
  {
    id: 2,
    productName: '测试商品2',
    merchantName: '测试商家2',
    categoryName: '日用百货 > 清洁用品',
    price: 29.9,
    auditStatus: 0,
    submitTime: '2026-03-30 09:30:00',
    promotionEnabled: false
  },
  {
    id: 3,
    productName: '测试商品3',
    merchantName: '测试商家1',
    categoryName: '食品生鲜 > 蔬菜',
    price: 9.9,
    auditStatus: 1,
    submitTime: '2026-03-29 16:00:00',
    promotionEnabled: true
  }
])

const auditLogList = ref([
  {
    id: 1,
    executeTime: '2026-03-30 10:00:00',
    totalCount: 10,
    passCount: 8,
    rejectCount: 1,
    manualCount: 1,
    status: 'success'
  },
  {
    id: 2,
    executeTime: '2026-03-29 16:00:00',
    totalCount: 15,
    passCount: 12,
    rejectCount: 2,
    manualCount: 1,
    status: 'success'
  }
])

const categoryList = ref([
  { id: 1, name: '食品生鲜' },
  { id: 2, name: '日用百货' },
  { id: 3, name: '数码产品' },
  { id: 4, name: '服装鞋包' },
  { id: 5, name: '家居用品' }
])

const auditDialogTitle = ref('商品审核')

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  searchForm.productName = ''
  searchForm.merchantName = ''
  searchForm.auditStatus = null
  handleSearch()
}

const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

const handleSelectionChange = (rows: any[]) => {
  selectedRows.value = rows
}

const handleBatchAudit = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要审核的商品')
    return
  }
  ElMessageBox.confirm('确定要批量审核选中的商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('批量审核成功')
  })
}

const handleViewProduct = (row: any) => {
  Object.assign(auditForm, { ...row, result: row.auditStatus === 1 ? 1 : 2 })
  auditDialogTitle.value = '查看商品详情'
  auditDialogVisible.value = true
}

const handlePassAudit = (row: any) => {
  Object.assign(auditForm, { ...row, result: 1, promotionEnabled: row.promotionEnabled })
  auditDialogTitle.value = '审核商品'
  auditDialogVisible.value = true
}

const handleRejectAudit = (row: any) => {
  Object.assign(auditForm, { ...row, result: 2 })
  auditDialogTitle.value = '审核商品'
  auditDialogVisible.value = true
}

const handleBanProduct = (row: any) => {
  Object.assign(auditForm, { ...row, result: 3 })
  auditDialogTitle.value = '封禁商品'
  auditDialogVisible.value = true
}

const handleAuditConfirm = () => {
  if ((auditForm.result === 2 || auditForm.result === 3) && !auditForm.remark) {
    ElMessage.warning('请输入审核意见')
    return
  }
  auditDialogVisible.value = false
  let message = ''
  switch (auditForm.result) {
    case 1:
      message = '审核通过'
      break
    case 2:
      message = '审核驳回'
      break
    case 3:
      message = '商品已封禁'
      break
  }
  ElMessage.success(message)
}

const getAuditStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'success', 2: 'danger' }
  return types[status] || 'info'
}

const getAuditStatusText = (status: number) => {
  const texts: any = { 0: '待审核', 1: '已通过', 2: '已驳回' }
  return texts[status] || '未知'
}

// 自动审核相关方法
const handleAutoAudit = () => {
  autoAuditDialogVisible.value = true
}

const addForbiddenWord = () => {
  if (newForbiddenWord.value.trim()) {
    autoAuditForm.forbiddenWords.push(newForbiddenWord.value.trim())
    newForbiddenWord.value = ''
  }
}

const removeForbiddenWord = (index: number) => {
  autoAuditForm.forbiddenWords.splice(index, 1)
}

const handleExecuteAutoAudit = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    autoAuditDialogVisible.value = false
    ElMessage.success('自动审核执行成功')
    // 模拟自动审核结果
    const result = {
      totalCount: 10,
      passCount: 8,
      rejectCount: 1,
      manualCount: 1
    }
    ElMessageBox.alert(`自动审核完成\n处理商品数: ${result.totalCount}\n通过数: ${result.passCount}\n驳回数: ${result.rejectCount}\n人工审核数: ${result.manualCount}`, '审核结果', {
      confirmButtonText: '查看日志',
      callback: () => {
        auditLogDialogVisible.value = true
      }
    })
  }, 1000)
}

const handleViewLogDetail = (row: any) => {
  ElMessage.info('查看日志详情')
}

const handleLogSizeChange = () => {
  // 日志分页大小变化
}

const handleLogPageChange = () => {
  // 日志分页页码变化
}

onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.product-audit-container {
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