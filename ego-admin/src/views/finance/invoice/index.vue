<template>
  <div class="finance-invoice-container">
    <el-card>
      <div class="section-header">
        <span>发票管理</span>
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
          <el-form-item label="发票状态">
            <el-select v-model="searchForm.status" placeholder="请选择发票状态">
              <el-option label="待审核" :value="0" />
              <el-option label="已审核" :value="1" />
              <el-option label="已开票" :value="2" />
              <el-option label="已邮寄" :value="3" />
              <el-option label="已拒绝" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="发票类型">
            <el-select v-model="searchForm.type" placeholder="请选择发票类型">
              <el-option label="增值税普通发票" :value="1" />
              <el-option label="增值税专用发票" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="搜索">
            <el-input v-model="searchForm.keyword" placeholder="请输入商家名称/发票号" style="width: 200px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 发票列表 -->
      <div class="data-table">
        <el-card>
          <el-table :data="invoiceList" border stripe>
            <el-table-column prop="id" label="发票ID" width="120" />
            <el-table-column prop="invoiceNo" label="发票号" width="180" />
            <el-table-column prop="merchantName" label="商家名称" width="150" />
            <el-table-column prop="type" label="发票类型" width="120">
              <template #default="{ row }">
                <el-tag size="small" :type="row.type === 1 ? 'primary' : 'success'">
                  {{ row.type === 1 ? '普通发票' : '专用发票' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="发票金额" width="120" />
            <el-table-column prop="status" label="状态" width="120">
              <template #default="{ row }">
                <el-tag v-if="row.status === 0" size="small">待审核</el-tag>
                <el-tag v-else-if="row.status === 1" size="small" type="info">已审核</el-tag>
                <el-tag v-else-if="row.status === 2" size="small" type="success">已开票</el-tag>
                <el-tag v-else-if="row.status === 3" size="small" type="warning">已邮寄</el-tag>
                <el-tag v-else size="small" type="danger">已拒绝</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="applyTime" label="申请时间" width="180" />
            <el-table-column prop="invoiceTime" label="开票时间" width="180" />
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button v-if="row.status === 0" type="primary" size="small" @click="handleAudit(row)">审核</el-button>
                <el-button v-if="row.status === 1" type="success" size="small" @click="handleInvoice(row)">开票</el-button>
                <el-button v-if="row.status === 2" type="warning" size="small" @click="handleMail(row)">邮寄</el-button>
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
    <el-dialog v-model="auditDialogVisible" title="发票审核" width="600px">
      <el-form :model="auditForm" label-width="120px">
        <el-form-item label="发票ID">
          <el-input v-model="auditForm.id" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="auditForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="发票类型">
          <el-input v-model="auditForm.typeText" disabled />
        </el-form-item>
        <el-form-item label="发票金额">
          <el-input v-model="auditForm.amount" disabled />
        </el-form-item>
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio :label="1">通过</el-radio>
            <el-radio :label="4">拒绝</el-radio>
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

    <!-- 开票对话框 -->
    <el-dialog v-model="invoiceDialogVisible" title="开具发票" width="600px">
      <el-form :model="invoiceForm" label-width="120px">
        <el-form-item label="发票ID">
          <el-input v-model="invoiceForm.id" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="invoiceForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="发票类型">
          <el-input v-model="invoiceForm.typeText" disabled />
        </el-form-item>
        <el-form-item label="发票金额">
          <el-input v-model="invoiceForm.amount" disabled />
        </el-form-item>
        <el-form-item label="发票号">
          <el-input v-model="invoiceForm.invoiceNo" placeholder="请输入发票号" />
        </el-form-item>
        <el-form-item label="开票备注">
          <el-input v-model="invoiceForm.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="invoiceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleInvoiceSubmit">确认开票</el-button>
      </template>
    </el-dialog>

    <!-- 邮寄对话框 -->
    <el-dialog v-model="mailDialogVisible" title="邮寄发票" width="600px">
      <el-form :model="mailForm" label-width="120px">
        <el-form-item label="发票ID">
          <el-input v-model="mailForm.id" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="mailForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="收件人">
          <el-input v-model="mailForm.recipient" placeholder="请输入收件人" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="mailForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="邮寄地址">
          <el-input v-model="mailForm.address" type="textarea" placeholder="请输入邮寄地址" />
        </el-form-item>
        <el-form-item label="快递公司">
          <el-select v-model="mailForm.expressCompany" placeholder="请选择快递公司">
            <el-option label="顺丰速运" :value="1" />
            <el-option label="中通快递" :value="2" />
            <el-option label="韵达快递" :value="3" />
            <el-option label="申通快递" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="快递单号">
          <el-input v-model="mailForm.expressNo" placeholder="请输入快递单号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mailDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleMailSubmit">确认邮寄</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="发票详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="发票ID">
          <el-input v-model="detailForm.id" disabled />
        </el-form-item>
        <el-form-item label="发票号">
          <el-input v-model="detailForm.invoiceNo" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="detailForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="发票类型">
          <el-input v-model="detailForm.typeText" disabled />
        </el-form-item>
        <el-form-item label="发票金额">
          <el-input v-model="detailForm.amount" disabled />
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
        <el-form-item label="开票时间">
          <el-input v-model="detailForm.invoiceTime" disabled />
        </el-form-item>
        <el-form-item label="收件人">
          <el-input v-model="detailForm.recipient" disabled />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="detailForm.phone" disabled />
        </el-form-item>
        <el-form-item label="邮寄地址">
          <el-input v-model="detailForm.address" type="textarea" disabled />
        </el-form-item>
        <el-form-item label="快递公司">
          <el-input v-model="detailForm.expressCompany" disabled />
        </el-form-item>
        <el-form-item label="快递单号">
          <el-input v-model="detailForm.expressNo" disabled />
        </el-form-item>
        <el-form-item label="邮寄时间">
          <el-input v-model="detailForm.mailTime" disabled />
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

// 发票列表
const invoiceList = ref([
  {
    id: 'IN20260330001',
    invoiceNo: '',
    merchantName: '商家A',
    type: 1,
    amount: '¥10,000.00',
    status: 0,
    applyTime: '2026-03-30 10:00:00',
    invoiceTime: ''
  },
  {
    id: 'IN20260330002',
    invoiceNo: '',
    merchantName: '商家B',
    type: 2,
    amount: '¥5,000.00',
    status: 1,
    applyTime: '2026-03-30 09:30:00',
    invoiceTime: ''
  },
  {
    id: 'IN20260329001',
    invoiceNo: '1234567890',
    merchantName: '商家C',
    type: 1,
    amount: '¥8,000.00',
    status: 2,
    applyTime: '2026-03-29 16:00:00',
    invoiceTime: '2026-03-30 10:00:00'
  },
  {
    id: 'IN20260329002',
    invoiceNo: '0987654321',
    merchantName: '商家D',
    type: 2,
    amount: '¥3,000.00',
    status: 3,
    applyTime: '2026-03-29 14:00:00',
    invoiceTime: '2026-03-29 15:00:00'
  }
])

// 审核对话框
const auditDialogVisible = ref(false)
const auditForm = reactive({
  id: '',
  merchantName: '',
  typeText: '',
  amount: '',
  result: 1,
  remark: ''
})

// 开票对话框
const invoiceDialogVisible = ref(false)
const invoiceForm = reactive({
  id: '',
  merchantName: '',
  typeText: '',
  amount: '',
  invoiceNo: '',
  remark: ''
})

// 邮寄对话框
const mailDialogVisible = ref(false)
const mailForm = reactive({
  id: '',
  merchantName: '',
  recipient: '',
  phone: '',
  address: '',
  expressCompany: 1,
  expressNo: ''
})

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  id: '',
  invoiceNo: '',
  merchantName: '',
  typeText: '',
  amount: '',
  statusText: '',
  applyTime: '',
  auditTime: '',
  auditRemark: '',
  invoiceTime: '',
  recipient: '',
  phone: '',
  address: '',
  expressCompany: '',
  expressNo: '',
  mailTime: ''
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
  auditForm.merchantName = row.merchantName
  auditForm.typeText = row.type === 1 ? '增值税普通发票' : '增值税专用发票'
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

// 处理开票
const handleInvoice = (row: any) => {
  invoiceForm.id = row.id
  invoiceForm.merchantName = row.merchantName
  invoiceForm.typeText = row.type === 1 ? '增值税普通发票' : '增值税专用发票'
  invoiceForm.amount = row.amount
  invoiceForm.invoiceNo = ''
  invoiceForm.remark = ''
  invoiceDialogVisible.value = true
}

// 处理开票提交
const handleInvoiceSubmit = () => {
  ElMessage.success('开票成功')
  invoiceDialogVisible.value = false
}

// 处理邮寄
const handleMail = (row: any) => {
  mailForm.id = row.id
  mailForm.merchantName = row.merchantName
  mailForm.recipient = ''
  mailForm.phone = ''
  mailForm.address = ''
  mailForm.expressCompany = 1
  mailForm.expressNo = ''
  mailDialogVisible.value = true
}

// 处理邮寄提交
const handleMailSubmit = () => {
  ElMessage.success('邮寄成功')
  mailDialogVisible.value = false
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.id = row.id
  detailForm.invoiceNo = row.invoiceNo
  detailForm.merchantName = row.merchantName
  detailForm.typeText = row.type === 1 ? '增值税普通发票' : '增值税专用发票'
  detailForm.amount = row.amount
  switch (row.status) {
    case 0: detailForm.statusText = '待审核'; break
    case 1: detailForm.statusText = '已审核'; break
    case 2: detailForm.statusText = '已开票'; break
    case 3: detailForm.statusText = '已邮寄'; break
    case 4: detailForm.statusText = '已拒绝'; break
  }
  detailForm.applyTime = row.applyTime
  detailForm.auditTime = row.status >= 1 ? '2026-03-30 10:30:00' : ''
  detailForm.auditRemark = row.status === 4 ? '不符合开票条件' : '审核通过'
  detailForm.invoiceTime = row.status >= 2 ? row.invoiceTime : ''
  detailForm.recipient = row.status >= 3 ? '张三' : ''
  detailForm.phone = row.status >= 3 ? '13800138000' : ''
  detailForm.address = row.status >= 3 ? '北京市朝阳区某某路123号' : ''
  detailForm.expressCompany = row.status >= 3 ? '顺丰速运' : ''
  detailForm.expressNo = row.status >= 3 ? 'SF1234567890' : ''
  detailForm.mailTime = row.status >= 3 ? '2026-03-30 14:00:00' : ''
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
.finance-invoice-container {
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