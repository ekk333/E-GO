<template>
  <div class="finance-withdrawal-container">
    <el-card>
      <div class="section-header">
        <span>提现管理</span>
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
          <el-form-item label="提现状态">
            <el-select v-model="searchForm.status" placeholder="请选择提现状态">
              <el-option label="待审核" :value="0" />
              <el-option label="已审核" :value="1" />
              <el-option label="已打款" :value="2" />
              <el-option label="已拒绝" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="提现类型">
            <el-select v-model="searchForm.type" placeholder="请选择提现类型">
              <el-option label="商家提现" :value="1" />
              <el-option label="团长提现" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="搜索">
            <el-input v-model="searchForm.keyword" placeholder="请输入商家/团长名称" style="width: 200px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 提现列表 -->
      <div class="data-table">
        <el-card>
          <el-table :data="withdrawalList" border stripe>
            <el-table-column prop="id" label="提现ID" width="120" />
            <el-table-column prop="name" label="申请人" width="150" />
            <el-table-column prop="type" label="提现类型" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.type === 1" size="small" type="primary">商家</el-tag>
                <el-tag v-else size="small" type="success">团长</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="提现金额" width="120" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.status === 0" size="small">待审核</el-tag>
                <el-tag v-else-if="row.status === 1" size="small" type="info">已审核</el-tag>
                <el-tag v-else-if="row.status === 2" size="small" type="success">已打款</el-tag>
                <el-tag v-else size="small" type="danger">已拒绝</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="applyTime" label="申请时间" width="180" />
            <el-table-column prop="auditTime" label="审核时间" width="180" />
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button v-if="row.status === 0" type="primary" size="small" @click="handleAudit(row)">审核</el-button>
                <el-button v-if="row.status === 1" type="success" size="small" @click="handlePay(row)">打款</el-button>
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

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" title="提现审核" width="600px">
      <el-form :model="auditForm" label-width="120px">
        <el-form-item label="提现ID">
          <el-input v-model="auditForm.id" disabled />
        </el-form-item>
        <el-form-item label="申请人">
          <el-input v-model="auditForm.name" disabled />
        </el-form-item>
        <el-form-item label="提现金额">
          <el-input v-model="auditForm.amount" disabled />
        </el-form-item>
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="3">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核备注">
          <el-input v-model="auditForm.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAuditSubmit">提交</el-button>
      </template>
    </el-dialog>

    <!-- 打款对话框 -->
    <el-dialog v-model="payDialogVisible" title="确认打款" width="600px">
      <el-form :model="payForm" label-width="120px">
        <el-form-item label="提现ID">
          <el-input v-model="payForm.id" disabled />
        </el-form-item>
        <el-form-item label="申请人">
          <el-input v-model="payForm.name" disabled />
        </el-form-item>
        <el-form-item label="提现金额">
          <el-input v-model="payForm.amount" disabled />
        </el-form-item>
        <el-form-item label="打款方式">
          <el-select v-model="payForm.payMethod" placeholder="请选择打款方式">
            <el-option label="支付宝" :value="1" />
            <el-option label="微信" :value="2" />
            <el-option label="银行转账" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="打款备注">
          <el-input v-model="payForm.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="payDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePaySubmit">确认打款</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="提现详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="提现ID">
          <el-input v-model="detailForm.id" disabled />
        </el-form-item>
        <el-form-item label="申请人">
          <el-input v-model="detailForm.name" disabled />
        </el-form-item>
        <el-form-item label="提现类型">
          <el-input v-model="detailForm.typeText" disabled />
        </el-form-item>
        <el-form-item label="提现金额">
          <el-input v-model="detailForm.amount" disabled />
        </el-form-item>
        <el-form-item label="提现账户">
          <el-input v-model="detailForm.account" disabled />
        </el-form-item>
        <el-form-item label="状态">
          <el-input v-model="detailForm.statusText" disabled />
        </el-form-item>
        <el-form-item label="申请时间">
          <el-input v-model="detailForm.applyTime" disabled />
        </el-form-item>
        <el-form-item label="审核时间">
          <el-input v-model="detailForm.auditTime" disabled />
        </el-form-item>
        <el-form-item label="审核备注">
          <el-input v-model="detailForm.auditRemark" type="textarea" disabled />
        </el-form-item>
        <el-form-item label="打款时间">
          <el-input v-model="detailForm.payTime" disabled />
        </el-form-item>
        <el-form-item label="打款备注">
          <el-input v-model="detailForm.payRemark" type="textarea" disabled />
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
  status: '',
  type: '',
  keyword: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 提现列表
const withdrawalList = ref([
  {
    id: 'WD20260330001',
    name: '商家A',
    type: 1,
    amount: '¥10,000.00',
    status: 0,
    applyTime: '2026-03-30 10:00:00',
    auditTime: ''
  },
  {
    id: 'WD20260330002',
    name: '团长B',
    type: 2,
    amount: '¥5,000.00',
    status: 1,
    applyTime: '2026-03-30 09:30:00',
    auditTime: '2026-03-30 10:30:00'
  },
  {
    id: 'WD20260329001',
    name: '商家C',
    type: 1,
    amount: '¥8,000.00',
    status: 2,
    applyTime: '2026-03-29 16:00:00',
    auditTime: '2026-03-29 16:30:00'
  },
  {
    id: 'WD20260329002',
    name: '团长D',
    type: 2,
    amount: '¥3,000.00',
    status: 3,
    applyTime: '2026-03-29 14:00:00',
    auditTime: '2026-03-29 15:00:00'
  }
])

// 审核对话框
const auditDialogVisible = ref(false)
const auditForm = reactive({
  id: '',
  name: '',
  amount: '',
  result: 1,
  remark: ''
})

// 打款对话框
const payDialogVisible = ref(false)
const payForm = reactive({
  id: '',
  name: '',
  amount: '',
  payMethod: 1,
  remark: ''
})

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  id: '',
  name: '',
  typeText: '',
  amount: '',
  account: '',
  statusText: '',
  applyTime: '',
  auditTime: '',
  auditRemark: '',
  payTime: '',
  payRemark: ''
})

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.status = ''
  searchForm.type = ''
  searchForm.keyword = ''
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理审核
const handleAudit = (row: any) => {
  auditForm.id = row.id
  auditForm.name = row.name
  auditForm.amount = row.amount
  auditForm.result = 1
  auditForm.remark = ''
  auditDialogVisible.value = true
}

// 处理审核提交
const handleAuditSubmit = () => {
  ElMessage.success('审核成功')
  auditDialogVisible.value = false
}

// 处理打款
const handlePay = (row: any) => {
  payForm.id = row.id
  payForm.name = row.name
  payForm.amount = row.amount
  payForm.payMethod = 1
  payForm.remark = ''
  payDialogVisible.value = true
}

// 处理打款提交
const handlePaySubmit = () => {
  ElMessage.success('打款成功')
  payDialogVisible.value = false
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.id = row.id
  detailForm.name = row.name
  detailForm.typeText = row.type === 1 ? '商家提现' : '团长提现'
  detailForm.amount = row.amount
  detailForm.account = '****1234'
  switch (row.status) {
    case 0: detailForm.statusText = '待审核'; break
    case 1: detailForm.statusText = '已审核'; break
    case 2: detailForm.statusText = '已打款'; break
    case 3: detailForm.statusText = '已拒绝'; break
  }
  detailForm.applyTime = row.applyTime
  detailForm.auditTime = row.auditTime
  detailForm.auditRemark = row.status === 3 ? '不符合提现条件' : '审核通过'
  detailForm.payTime = row.status === 2 ? '2026-03-29 17:00:00' : ''
  detailForm.payRemark = row.status === 2 ? '银行转账已完成' : ''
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
.finance-withdrawal-container {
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