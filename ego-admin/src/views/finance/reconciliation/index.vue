<template>
  <div class="finance-reconciliation-container">
    <el-card>
      <div class="section-header">
        <span>对账管理</span>
        <el-button type="primary" @click="handleReconciliation">自动对账</el-button>
        <el-button type="primary" @click="handleExport">导出报表</el-button>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item label="支付渠道">
            <el-select v-model="searchForm.channel" placeholder="请选择支付渠道">
              <el-option label="支付宝" :value="1" />
              <el-option label="微信支付" :value="2" />
              <el-option label="银行转账" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="对账状态">
            <el-select v-model="searchForm.status" placeholder="请选择对账状态">
              <el-option label="未对账" :value="0" />
              <el-option label="对账一致" :value="1" />
              <el-option label="对账差异" :value="2" />
              <el-option label="已处理" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 对账列表 -->
      <div class="data-table">
        <el-card>
          <el-table :data="reconciliationList" border stripe>
            <el-table-column prop="id" label="对账ID" width="120" />
            <el-table-column prop="date" label="对账日期" width="120" />
            <el-table-column prop="channel" label="支付渠道" width="120">
              <template #default="{ row }">
                <el-tag size="small" :type="row.channel === 1 ? 'primary' : row.channel === 2 ? 'success' : 'warning'">
                  {{ row.channel === 1 ? '支付宝' : row.channel === 2 ? '微信支付' : '银行转账' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="platformAmount" label="平台金额" width="120" />
            <el-table-column prop="channelAmount" label="渠道金额" width="120" />
            <el-table-column prop="diffAmount" label="差异金额" width="120">
              <template #default="{ row }">
                <span v-if="row.diffAmount !== '¥0.00'" style="color: #F56C6C">{{ row.diffAmount }}</span>
                <span v-else style="color: #67C23A">{{ row.diffAmount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="120">
              <template #default="{ row }">
                <el-tag v-if="row.status === 0" size="small">未对账</el-tag>
                <el-tag v-else-if="row.status === 1" size="small" type="success">对账一致</el-tag>
                <el-tag v-else-if="row.status === 2" size="small" type="warning">对账差异</el-tag>
                <el-tag v-else size="small" type="info">已处理</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reconciliationTime" label="对账时间" width="180" />
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button v-if="row.status === 0" type="primary" size="small" @click="handleSingleReconciliation(row)">对账</el-button>
                <el-button v-if="row.status === 2" type="warning" size="small" @click="handleDiffProcess(row)">处理差异</el-button>
                <el-button link type="primary" size="small" @click="handleViewDetail(row)">查看</el-button>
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
      </div>
    </el-card>

    <!-- 差异处理对话框 -->
    <el-dialog v-model="diffDialogVisible" title="处理对账差异" width="600px">
      <el-form :model="diffForm" label-width="120px">
        <el-form-item label="对账ID">
          <el-input v-model="diffForm.id" disabled />
        </el-form-item>
        <el-form-item label="对账日期">
          <el-input v-model="diffForm.date" disabled />
        </el-form-item>
        <el-form-item label="支付渠道">
          <el-input v-model="diffForm.channelText" disabled />
        </el-form-item>
        <el-form-item label="平台金额">
          <el-input v-model="diffForm.platformAmount" disabled />
        </el-form-item>
        <el-form-item label="渠道金额">
          <el-input v-model="diffForm.channelAmount" disabled />
        </el-form-item>
        <el-form-item label="差异金额">
          <el-input v-model="diffForm.diffAmount" disabled />
        </el-form-item>
        <el-form-item label="差异原因">
          <el-select v-model="diffForm.reason" placeholder="请选择差异原因">
            <el-option label="时间差异" :value="1" />
            <el-option label="金额误差" :value="2" />
            <el-option label="交易重复" :value="3" />
            <el-option label="其他" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理备注">
          <el-input v-model="diffForm.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="diffDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDiffSubmit">提交处理</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="对账详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="对账ID">
          <el-input v-model="detailForm.id" disabled />
        </el-form-item>
        <el-form-item label="对账日期">
          <el-input v-model="detailForm.date" disabled />
        </el-form-item>
        <el-form-item label="支付渠道">
          <el-input v-model="detailForm.channelText" disabled />
        </el-form-item>
        <el-form-item label="平台金额">
          <el-input v-model="detailForm.platformAmount" disabled />
        </el-form-item>
        <el-form-item label="渠道金额">
          <el-input v-model="detailForm.channelAmount" disabled />
        </el-form-item>
        <el-form-item label="差异金额">
          <el-input v-model="detailForm.diffAmount" disabled />
        </el-form-item>
        <el-form-item label="状态">
          <el-input v-model="detailForm.statusText" disabled />
        </el-form-item>
        <el-form-item label="对账时间">
          <el-input v-model="detailForm.reconciliationTime" disabled />
        </el-form-item>
        <el-form-item label="差异原因">
          <el-input v-model="detailForm.reason" disabled />
        </el-form-item>
        <el-form-item label="处理备注">
          <el-input v-model="detailForm.remark" type="textarea" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  dateRange: [] as Date[],
  channel: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 对账列表
const reconciliationList = ref([
  {
    id: 'RC20260330001',
    date: '2026-03-30',
    channel: 1,
    platformAmount: '¥10,000.00',
    channelAmount: '¥10,000.00',
    diffAmount: '¥0.00',
    status: 1,
    reconciliationTime: '2026-03-30 10:00:00'
  },
  {
    id: 'RC20260330002',
    date: '2026-03-30',
    channel: 2,
    platformAmount: '¥8,000.00',
    channelAmount: '¥7,999.00',
    diffAmount: '¥1.00',
    status: 2,
    reconciliationTime: '2026-03-30 10:30:00'
  },
  {
    id: 'RC20260329001',
    date: '2026-03-29',
    channel: 3,
    platformAmount: '¥5,000.00',
    channelAmount: '¥5,000.00',
    diffAmount: '¥0.00',
    status: 1,
    reconciliationTime: '2026-03-29 16:00:00'
  },
  {
    id: 'RC20260329002',
    date: '2026-03-29',
    channel: 1,
    platformAmount: '¥12,000.00',
    channelAmount: '¥11,998.00',
    diffAmount: '¥2.00',
    status: 3,
    reconciliationTime: '2026-03-29 15:00:00'
  }
])

// 差异处理对话框
const diffDialogVisible = ref(false)
const diffForm = reactive({
  id: '',
  date: '',
  channelText: '',
  platformAmount: '',
  channelAmount: '',
  diffAmount: '',
  reason: '',
  remark: ''
})

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  id: '',
  date: '',
  channelText: '',
  platformAmount: '',
  channelAmount: '',
  diffAmount: '',
  statusText: '',
  reconciliationTime: '',
  reason: '',
  remark: ''
})

// 处理自动对账
const handleReconciliation = () => {
  ElMessage.success('自动对账成功')
}

// 处理单个对账
const handleSingleReconciliation = (row: any) => {
  ElMessage.success('对账成功')
}

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.channel = ''
  searchForm.status = ''
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理差异
const handleDiffProcess = (row: any) => {
  diffForm.id = row.id
  diffForm.date = row.date
  diffForm.channelText = row.channel === 1 ? '支付宝' : row.channel === 2 ? '微信支付' : '银行转账'
  diffForm.platformAmount = row.platformAmount
  diffForm.channelAmount = row.channelAmount
  diffForm.diffAmount = row.diffAmount
  diffForm.reason = ''
  diffForm.remark = ''
  diffDialogVisible.value = true
}

// 处理差异提交
const handleDiffSubmit = () => {
  ElMessage.success('差异处理成功')
  diffDialogVisible.value = false
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.id = row.id
  detailForm.date = row.date
  detailForm.channelText = row.channel === 1 ? '支付宝' : row.channel === 2 ? '微信支付' : '银行转账'
  detailForm.platformAmount = row.platformAmount
  detailForm.channelAmount = row.channelAmount
  detailForm.diffAmount = row.diffAmount
  switch (row.status) {
    case 0: detailForm.statusText = '未对账'; break
    case 1: detailForm.statusText = '对账一致'; break
    case 2: detailForm.statusText = '对账差异'; break
    case 3: detailForm.statusText = '已处理'; break
  }
  detailForm.reconciliationTime = row.reconciliationTime
  detailForm.reason = row.status === 3 ? '时间差异' : ''
  detailForm.remark = row.status === 3 ? '已确认差异原因，无需处理' : ''
  detailDialogVisible.value = true
}

// 处理分页
const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}
</script>

<style lang="scss" scoped>
.finance-reconciliation-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .data-table {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>