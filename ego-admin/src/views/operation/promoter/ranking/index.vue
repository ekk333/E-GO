<template>
  <div class="operation-promoter-ranking-container">
    <el-card>
      <div class="section-header">
        <span>团长业绩排名</span>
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
          <el-form-item label="排名维度">
            <el-select v-model="searchForm.rankingDimension" placeholder="请选择排名维度">
              <el-option label="推广订单量" :value="'orderCount'" />
              <el-option label="成交额" :value="'amount'" />
              <el-option label="佣金收入" :value="'commission'" />
            </el-select>
          </el-form-item>
          <el-form-item label="团长等级">
            <el-select v-model="searchForm.level" placeholder="请选择团长等级">
              <el-option label="全部" :value="''" />
              <el-option label="普通团长" :value="1" />
              <el-option label="高级团长" :value="2" />
              <el-option label="钻石团长" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 团长排名列表 -->
      <div class="data-table">
        <el-card>
          <el-table :data="promoterList" border stripe>
            <el-table-column label="排名" width="80" type="index" :index="indexMethod" />
            <el-table-column prop="promoterName" label="团长名称" width="150" />
            <el-table-column prop="level" label="团长等级" width="100">
              <template #default="{ row }">
                <el-tag :type="row.level === 1 ? '' : row.level === 2 ? 'warning' : 'danger'" size="small">
                  {{ row.level === 1 ? '普通' : row.level === 2 ? '高级' : '钻石' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="orderCount" label="推广订单量" width="120" />
            <el-table-column prop="amount" label="成交额" width="120" />
            <el-table-column prop="commission" label="佣金收入" width="120" />
            <el-table-column prop="avgOrderAmount" label="平均订单金额" width="120" />
            <el-table-column prop="activeDays" label="活跃天数" width="100" />
            <el-table-column prop="performanceScore" label="业绩评分" width="100" />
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
    <el-dialog v-model="detailDialogVisible" title="团长业绩详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="团长名称">
          <el-input v-model="detailForm.promoterName" disabled />
        </el-form-item>
        <el-form-item label="团长等级">
          <el-input v-model="detailForm.level" disabled />
        </el-form-item>
        <el-form-item label="推广订单量">
          <el-input v-model="detailForm.orderCount" disabled />
        </el-form-item>
        <el-form-item label="成交额">
          <el-input v-model="detailForm.amount" disabled />
        </el-form-item>
        <el-form-item label="佣金收入">
          <el-input v-model="detailForm.commission" disabled />
        </el-form-item>
        <el-form-item label="平均订单金额">
          <el-input v-model="detailForm.avgOrderAmount" disabled />
        </el-form-item>
        <el-form-item label="活跃天数">
          <el-input v-model="detailForm.activeDays" disabled />
        </el-form-item>
        <el-form-item label="业绩评分">
          <el-input v-model="detailForm.performanceScore" disabled />
        </el-form-item>
        <el-form-item label="注册时间">
          <el-input v-model="detailForm.registerTime" disabled />
        </el-form-item>
        <el-form-item label="所属区域">
          <el-input v-model="detailForm.region" disabled />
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
  rankingDimension: 'orderCount',
  level: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 200
})

// 团长列表
const promoterList = ref([
  {
    promoterName: '团长A',
    level: 3,
    orderCount: 1250,
    amount: '¥125,000.00',
    commission: '¥12,500.00',
    avgOrderAmount: '¥100.00',
    activeDays: 30,
    performanceScore: 98
  },
  {
    promoterName: '团长B',
    level: 2,
    orderCount: 980,
    amount: '¥98,000.00',
    commission: '¥9,800.00',
    avgOrderAmount: '¥100.00',
    activeDays: 28,
    performanceScore: 95
  },
  {
    promoterName: '团长C',
    level: 3,
    orderCount: 850,
    amount: '¥85,000.00',
    commission: '¥8,500.00',
    avgOrderAmount: '¥100.00',
    activeDays: 29,
    performanceScore: 92
  },
  {
    promoterName: '团长D',
    level: 1,
    orderCount: 720,
    amount: '¥72,000.00',
    commission: '¥7,200.00',
    avgOrderAmount: '¥100.00',
    activeDays: 25,
    performanceScore: 88
  },
  {
    promoterName: '团长E',
    level: 2,
    orderCount: 650,
    amount: '¥65,000.00',
    commission: '¥6,500.00',
    avgOrderAmount: '¥100.00',
    activeDays: 26,
    performanceScore: 85
  }
])

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  promoterName: '',
  level: '',
  orderCount: '',
  amount: '',
  commission: '',
  avgOrderAmount: '',
  activeDays: '',
  performanceScore: '',
  registerTime: '',
  region: ''
})

// 排名索引方法
const indexMethod = (index: number) => {
  return (pagination.page - 1) * pagination.size + index + 1
}

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.rankingDimension = 'orderCount'
  searchForm.level = ''
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.promoterName = row.promoterName
  detailForm.level = row.level === 1 ? '普通团长' : row.level === 2 ? '高级团长' : '钻石团长'
  detailForm.orderCount = row.orderCount.toString()
  detailForm.amount = row.amount
  detailForm.commission = row.commission
  detailForm.avgOrderAmount = row.avgOrderAmount
  detailForm.activeDays = row.activeDays.toString()
  detailForm.performanceScore = row.performanceScore.toString()
  detailForm.registerTime = '2026-01-01'
  detailForm.region = '朝阳区'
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
.operation-promoter-ranking-container {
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