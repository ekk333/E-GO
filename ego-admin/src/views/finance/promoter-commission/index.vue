<template>
  <div class="finance-promoter-commission-container">
    <el-card>
      <div class="section-header">
        <span>团长佣金报表</span>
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
          <el-form-item label="团长">
            <el-input v-model="searchForm.promoterName" placeholder="请输入团长名称" style="width: 200px" />
          </el-form-item>
          <el-form-item label="佣金状态">
            <el-select v-model="searchForm.status" placeholder="请选择佣金状态">
              <el-option label="待结算" :value="0" />
              <el-option label="已结算" :value="1" />
              <el-option label="已扣罚" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 关键指标 -->
      <div class="metrics">
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ totalCommission }}</div>
            <div class="metric-label">总佣金</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ paidCommission }}</div>
            <div class="metric-label">已发放佣金</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ pendingCommission }}</div>
            <div class="metric-label">待结算佣金</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ penalizedCommission }}</div>
            <div class="metric-label">扣罚金额</div>
          </div>
        </el-card>
      </div>

      <!-- 佣金明细 -->
      <div class="data-table">
        <el-card>
          <template #header>
            <span>佣金明细</span>
          </template>
          <el-table :data="commissionList" border stripe>
            <el-table-column prop="id" label="佣金ID" width="120" />
            <el-table-column prop="promoterName" label="团长名称" width="150" />
            <el-table-column prop="orderId" label="订单号" width="180" />
            <el-table-column prop="productName" label="商品名称" min-width="150" />
            <el-table-column prop="amount" label="佣金金额" width="120" />
            <el-table-column prop="rate" label="佣金比例" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.status === 0" size="small">待结算</el-tag>
                <el-tag v-else-if="row.status === 1" size="small" type="success">已结算</el-tag>
                <el-tag v-else size="small" type="danger">已扣罚</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="orderTime" label="订单时间" width="180" />
            <el-table-column prop="settlementTime" label="结算时间" width="180" />
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewDetail(row)">查看</el-button>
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="佣金详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="佣金ID">
          <el-input v-model="detailForm.id" disabled />
        </el-form-item>
        <el-form-item label="团长名称">
          <el-input v-model="detailForm.promoterName" disabled />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="detailForm.orderId" disabled />
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="detailForm.productName" disabled />
        </el-form-item>
        <el-form-item label="商品金额">
          <el-input v-model="detailForm.productAmount" disabled />
        </el-form-item>
        <el-form-item label="佣金比例">
          <el-input v-model="detailForm.rate" disabled />
        </el-form-item>
        <el-form-item label="佣金金额">
          <el-input v-model="detailForm.amount" disabled />
        </el-form-item>
        <el-form-item label="状态">
          <el-input v-model="detailForm.statusText" disabled />
        </el-form-item>
        <el-form-item label="订单时间">
          <el-input v-model="detailForm.orderTime" disabled />
        </el-form-item>
        <el-form-item label="结算时间">
          <el-input v-model="detailForm.settlementTime" disabled />
        </el-form-item>
        <el-form-item label="备注">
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
  promoterName: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 关键指标
const totalCommission = ref('¥128,500.00')
const paidCommission = ref('¥85,600.00')
const pendingCommission = ref('¥32,900.00')
const penalizedCommission = ref('¥10,000.00')

// 佣金明细
const commissionList = ref([
  {
    id: 'CM20260330001',
    promoterName: '团长A',
    orderId: 'ORD20260330001',
    productName: '商品A',
    amount: '¥100.00',
    rate: '5%',
    status: 0,
    orderTime: '2026-03-30 10:00:00',
    settlementTime: ''
  },
  {
    id: 'CM20260330002',
    promoterName: '团长B',
    orderId: 'ORD20260330002',
    productName: '商品B',
    amount: '¥150.00',
    rate: '6%',
    status: 1,
    orderTime: '2026-03-30 09:30:00',
    settlementTime: '2026-03-30 10:30:00'
  },
  {
    id: 'CM20260329001',
    promoterName: '团长C',
    orderId: 'ORD20260329001',
    productName: '商品C',
    amount: '¥200.00',
    rate: '8%',
    status: 2,
    orderTime: '2026-03-29 16:00:00',
    settlementTime: ''
  },
  {
    id: 'CM20260329002',
    promoterName: '团长D',
    orderId: 'ORD20260329002',
    productName: '商品D',
    amount: '¥80.00',
    rate: '4%',
    status: 1,
    orderTime: '2026-03-29 14:00:00',
    settlementTime: '2026-03-29 15:00:00'
  }
])

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  id: '',
  promoterName: '',
  orderId: '',
  productName: '',
  productAmount: '',
  rate: '',
  amount: '',
  statusText: '',
  orderTime: '',
  settlementTime: '',
  remark: ''
})

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.promoterName = ''
  searchForm.status = ''
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.id = row.id
  detailForm.promoterName = row.promoterName
  detailForm.orderId = row.orderId
  detailForm.productName = row.productName
  detailForm.productAmount = '¥2000.00'
  detailForm.rate = row.rate
  detailForm.amount = row.amount
  switch (row.status) {
    case 0: detailForm.statusText = '待结算'; break
    case 1: detailForm.statusText = '已结算'; break
    case 2: detailForm.statusText = '已扣罚'; break
  }
  detailForm.orderTime = row.orderTime
  detailForm.settlementTime = row.settlementTime
  detailForm.remark = row.status === 2 ? '违规推广，已扣罚' : '正常佣金'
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
.finance-promoter-commission-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 15px;
    margin-bottom: 20px;

    .metric-card {
      .metric-item {
        text-align: center;

        .metric-value {
          font-size: 24px;
          font-weight: bold;
          color: #409EFF;
          margin-bottom: 5px;
        }

        .metric-label {
          font-size: 14px;
          color: #606266;
        }
      }
    }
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