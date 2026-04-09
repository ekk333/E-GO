<template>
  <div class="aftersales-container">
    <el-card>
      <div class="section-header">
        <span>售后仲裁管理</span>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="售后状态">
            <el-select v-model="searchForm.status" placeholder="请选择售后状态" clearable>
              <el-option label="全部" :value="-1" />
              <el-option label="待处理" :value="0" />
              <el-option label="处理中" :value="1" />
              <el-option label="已完成" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item label="商家">
            <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="推广团长">
            <el-input v-model="searchForm.promoterName" placeholder="请输入团长姓名" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="aftersalesList" v-loading="loading" border stripe @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="merchantName" label="商家名称" width="120" />
        <el-table-column prop="userName" label="用户姓名" width="100" />
        <el-table-column prop="amount" label="售后金额" width="100" />
        <el-table-column prop="reason" label="申请原因" min-width="200" />
        <el-table-column prop="promoterName" label="推广团长" width="120" />
        <el-table-column prop="status" label="处理状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">查看</el-button>
            <el-button link type="warning" @click="handleArbitrate(row)" v-if="row.status !== 2">仲裁</el-button>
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

    <!-- 售后详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="售后详情" width="800px">
      <el-form :model="aftersalesDetail" label-width="120px">
        <el-form-item label="售后ID">
          <el-input v-model="aftersalesDetail.id" disabled />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="aftersalesDetail.orderNo" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="aftersalesDetail.merchantName" disabled />
        </el-form-item>
        <el-form-item label="用户姓名">
          <el-input v-model="aftersalesDetail.userName" disabled />
        </el-form-item>
        <el-form-item label="售后金额">
          <el-input v-model="aftersalesDetail.amount" disabled />
        </el-form-item>
        <el-form-item label="申请原因">
          <el-input v-model="aftersalesDetail.reason" type="textarea" :rows="3" disabled />
        </el-form-item>
        <el-form-item label="推广团长">
          <el-input v-model="aftersalesDetail.promoterName" disabled />
        </el-form-item>
        <el-form-item label="处理状态">
          <el-input :value="getStatusText(aftersalesDetail.status)" disabled />
        </el-form-item>
        <el-form-item label="申请时间">
          <el-input v-model="aftersalesDetail.createTime" disabled />
        </el-form-item>
        <el-form-item label="凭证">
          <div class="proof-list">
            <el-image v-for="(img, index) in aftersalesDetail.proofs" :key="index" :src="img" style="width: 100px; height: 100px; margin-right: 10px" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 仲裁处理对话框 -->
    <el-dialog v-model="arbitrateDialogVisible" title="仲裁处理" width="600px">
      <el-form :model="arbitrateForm" label-width="120px">
        <el-form-item label="售后ID">
          <el-input v-model="arbitrateForm.id" disabled />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="arbitrateForm.orderNo" disabled />
        </el-form-item>
        <el-form-item label="处理结果" required>
          <el-radio-group v-model="arbitrateForm.result">
            <el-radio :label="1">同意退款</el-radio>
            <el-radio :label="2">拒绝退款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="仲裁意见">
          <el-input v-model="arbitrateForm.remark" type="textarea" :rows="4" placeholder="请输入仲裁意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="arbitrateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveArbitrate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const detailDialogVisible = ref(false)
const arbitrateDialogVisible = ref(false)
const selectedAftersales = ref<any[]>([])

const searchForm = reactive({
  status: -1,
  timeRange: [],
  merchantName: '',
  promoterName: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const aftersalesList = ref([
  {
    id: 1,
    orderNo: '202603300001',
    merchantName: '商家1',
    userName: '用户1',
    amount: 1000,
    reason: '商品质量问题',
    promoterName: '团长1',
    status: 0,
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    orderNo: '202603290001',
    merchantName: '商家2',
    userName: '用户2',
    amount: 500,
    reason: '商品与描述不符',
    promoterName: '团长2',
    status: 1,
    createTime: '2026-03-29 16:00:00'
  }
])

const aftersalesDetail = reactive({
  id: 0,
  orderNo: '',
  merchantName: '',
  userName: '',
  amount: 0,
  reason: '',
  promoterName: '',
  status: 0,
  createTime: '',
  proofs: []
})

const arbitrateForm = reactive({
  id: 0,
  orderNo: '',
  result: 1,
  remark: ''
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleReset = () => {
  searchForm.status = -1
  searchForm.timeRange = []
  searchForm.merchantName = ''
  searchForm.promoterName = ''
  handleSearch()
}

const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

const handleSelectionChange = (rows: any[]) => {
  selectedAftersales.value = rows
}

const handleView = (row: any) => {
  Object.assign(aftersalesDetail, {
    ...row,
    proofs: []
  })
  detailDialogVisible.value = true
}

const handleArbitrate = (row: any) => {
  Object.assign(arbitrateForm, {
    id: row.id,
    orderNo: row.orderNo,
    result: 1,
    remark: ''
  })
  arbitrateDialogVisible.value = true
}

const handleSaveArbitrate = () => {
  if (!arbitrateForm.remark) {
    ElMessage.warning('请输入仲裁意见')
    return
  }
  arbitrateDialogVisible.value = false
  ElMessage.success('仲裁处理成功')
}

const getStatusType = (status: number) => {
  const types: any = { 0: 'warning', 1: 'info', 2: 'success' }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: any = { 0: '待处理', 1: '处理中', 2: '已完成' }
  return texts[status] || '未知'
}

onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.aftersales-container {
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

  .proof-list {
    display: flex;
    flex-wrap: wrap;
  }
}
</style>