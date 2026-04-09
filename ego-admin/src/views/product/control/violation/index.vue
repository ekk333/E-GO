<template>
  <div class="product-control-container">
    <el-card>
      <div class="section-header">
        <span>违规商品</span>
        <el-button type="primary" @click="handleBatchHandle">批量处理</el-button>
        <el-button type="success" @click="handleAutoDetect">自动识别违规商品</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="violationSearchForm">
          <el-form-item label="商品名称">
            <el-input v-model="violationSearchForm.productName" placeholder="请输入商品名称" clearable />
          </el-form-item>
          <el-form-item label="商家名称">
            <el-input v-model="violationSearchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="违规类型">
            <el-select v-model="violationSearchForm.violationType" placeholder="请选择违规类型" clearable>
              <el-option label="违禁品" :value="1" />
              <el-option label="虚假宣传" :value="2" />
              <el-option label="价格违规" :value="3" />
              <el-option label="其他" :value="4" />
            </el-select>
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
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家名称" width="120" />
        <el-table-column prop="violationType" label="违规类型" width="120">
          <template #default="{ row }">
            <el-tag type="danger">
              {{ getViolationTypeText(row.violationType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="violationReason" label="违规原因" min-width="200" />
        <el-table-column prop="detectTime" label="检测时间" width="180" />
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">
              {{ row.status === 1 ? '已处理' : '待处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewViolation(row)">查看</el-button>
            <el-button link type="danger" @click="handleHandleViolation(row)" v-if="row.status === 0">处理</el-button>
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

    <!-- 违规商品处理对话框 -->
    <el-dialog v-model="violationDialogVisible" title="处理违规商品" width="600px">
      <el-form :model="violationForm" label-width="120px">
        <el-form-item label="商品名称">
          <el-input v-model="violationForm.productName" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="violationForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="违规类型">
          <el-input :value="getViolationTypeText(violationForm.violationType)" disabled />
        </el-form-item>
        <el-form-item label="违规原因">
          <el-input v-model="violationForm.violationReason" disabled />
        </el-form-item>
        <el-form-item label="处理方式" required>
          <el-radio-group v-model="violationForm.handleType">
            <el-radio :label="1">下架商品</el-radio>
            <el-radio :label="2">封禁商品</el-radio>
            <el-radio :label="3">警告商家</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="处理意见">
          <el-input v-model="violationForm.handleRemark" type="textarea" :rows="4" placeholder="请输入处理意见" />
        </el-form-item>
        <el-form-item label="禁止推广">
          <el-switch v-model="violationForm.forbidPromotion" active-text="是" inactive-text="否" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="violationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveViolation">确定</el-button>
      </template>
    </el-dialog>

    <!-- 自动识别违规商品对话框 -->
    <el-dialog v-model="autoDetectDialogVisible" title="自动识别违规商品" width="800px">
      <el-form :model="autoDetectForm" label-width="120px">
        <el-form-item label="识别规则">
          <el-checkbox-group v-model="autoDetectForm.rules">
            <el-checkbox label="1">违禁品关键词检测</el-checkbox>
            <el-checkbox label="2">虚假宣传检测</el-checkbox>
            <el-checkbox label="3">价格违规检测</el-checkbox>
            <el-checkbox label="4">图片违规检测</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="检测范围">
          <el-checkbox v-model="autoDetectForm.includeOnline">包含在线商品</el-checkbox>
          <el-checkbox v-model="autoDetectForm.includeOffline">包含下架商品</el-checkbox>
          <el-checkbox v-model="autoDetectForm.includePending">包含待审核商品</el-checkbox>
        </el-form-item>
        <el-form-item label="处理方式">
          <el-radio-group v-model="autoDetectForm.autoHandle">
            <el-radio :label="0">仅识别，不自动处理</el-radio>
            <el-radio :label="1">自动下架违规商品</el-radio>
            <el-radio :label="2">自动封禁违规商品</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="禁止推广">
          <el-switch v-model="autoDetectForm.forbidPromotion" active-text="是" inactive-text="否" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="autoDetectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleExecuteAutoDetect">执行识别</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const violationDialogVisible = ref(false)
const autoDetectDialogVisible = ref(false)
const selectedViolations = ref<any[]>([])
const loading = ref(false)

// 违规商品相关
const violationSearchForm = reactive({
  productName: '',
  merchantName: '',
  violationType: null
})

const violationPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const violationForm = reactive({
  id: 0,
  productName: '',
  merchantName: '',
  violationType: 1,
  violationReason: '',
  handleType: 1,
  handleRemark: '',
  forbidPromotion: true
})

const violationList = ref([
  {
    id: 1,
    productName: '测试商品1',
    merchantName: '测试商家1',
    violationType: 1,
    violationReason: '包含违禁品关键词',
    detectTime: '2026-03-30 10:00:00',
    status: 0
  },
  {
    id: 2,
    productName: '测试商品2',
    merchantName: '测试商家2',
    violationType: 2,
    violationReason: '虚假宣传',
    detectTime: '2026-03-30 09:30:00',
    status: 1
  }
])

const violationLoading = ref(false)

// 自动识别相关
const autoDetectForm = reactive({
  rules: ['1', '2', '3'],
  includeOnline: true,
  includeOffline: false,
  includePending: true,
  autoHandle: 0,
  forbidPromotion: true
})

// 违规商品相关方法
const handleSearchViolation = () => {
  violationLoading.value = true
  setTimeout(() => {
    violationLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetViolation = () => {
  violationSearchForm.productName = ''
  violationSearchForm.merchantName = ''
  violationSearchForm.violationType = null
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

const handleBatchHandle = () => {
  if (selectedViolations.value.length === 0) {
    ElMessage.warning('请选择要处理的违规商品')
    return
  }
  ElMessageBox.confirm('确定要批量处理选中的违规商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('批量处理成功')
  })
}

const handleViewViolation = (row: any) => {
  Object.assign(violationForm, { ...row })
  violationDialogVisible.value = true
}

const handleHandleViolation = (row: any) => {
  Object.assign(violationForm, { ...row, handleType: 1, forbidPromotion: true })
  violationDialogVisible.value = true
}

const handleSaveViolation = () => {
  if (!violationForm.handleRemark) {
    ElMessage.warning('请输入处理意见')
    return
  }
  violationDialogVisible.value = false
  ElMessage.success('处理成功')
}

const getViolationTypeText = (type: number) => {
  const types: any = { 1: '违禁品', 2: '虚假宣传', 3: '价格违规', 4: '其他' }
  return types[type] || '未知'
}

// 自动识别相关方法
const handleAutoDetect = () => {
  autoDetectDialogVisible.value = true
}

const handleExecuteAutoDetect = () => {
  if (autoDetectForm.rules.length === 0) {
    ElMessage.warning('请至少选择一项识别规则')
    return
  }
  
  loading.value = true
  setTimeout(() => {
    loading.value = false
    autoDetectDialogVisible.value = false
    ElMessage.success('自动识别完成')
    
    // 模拟识别结果
    const result = {
      totalCount: 100,
      violationCount: 5,
      handledCount: autoDetectForm.autoHandle > 0 ? 5 : 0
    }
    
    ElMessageBox.alert(`自动识别完成\n检测商品数: ${result.totalCount}\n违规商品数: ${result.violationCount}\n自动处理数: ${result.handledCount}`, '识别结果', {
      confirmButtonText: '确定',
      callback: () => {
        // 刷新列表
        handleSearchViolation()
      }
    })
  }, 1500)
}

onMounted(() => {
  handleSearchViolation()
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