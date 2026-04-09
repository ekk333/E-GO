<template>
  <div class="finance-revenue-container">
    <el-card>
      <div class="section-header">
        <span>营收报表</span>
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
          <el-form-item label="统计周期">
            <el-select v-model="searchForm.period" placeholder="请选择统计周期">
              <el-option label="日" :value="'day'" />
              <el-option label="周" :value="'week'" />
              <el-option label="月" :value="'month'" />
              <el-option label="年" :value="'year'" />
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
            <div class="metric-value">{{ totalRevenue }}</div>
            <div class="metric-label">总营收</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ commissionRevenue }}</div>
            <div class="metric-label">佣金收入</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ feeRevenue }}</div>
            <div class="metric-label">手续费收入</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ otherRevenue }}</div>
            <div class="metric-label">其他收入</div>
          </div>
        </el-card>
      </div>

      <!-- 图表展示 -->
      <div class="charts">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>营收趋势</span>
              <el-select v-model="chartType" size="small">
                <el-option label="折线图" :value="'line'" />
                <el-option label="柱状图" :value="'bar'" />
              </el-select>
            </div>
          </template>
          <div class="chart-container">
            <div ref="trendChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>收入构成</span>
          </template>
          <div class="chart-container">
            <div ref="compositionChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 数据明细 -->
      <div class="data-table">
        <el-card>
          <template #header>
            <span>营收明细</span>
          </template>
          <el-table :data="revenueList" border stripe>
            <el-table-column prop="date" label="日期" width="150" />
            <el-table-column prop="commission" label="佣金收入" width="120" />
            <el-table-column prop="fee" label="手续费收入" width="120" />
            <el-table-column prop="other" label="其他收入" width="120" />
            <el-table-column prop="total" label="总收入" width="120" />
            <el-table-column prop="orderCount" label="订单数" width="100" />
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
    <el-dialog v-model="detailDialogVisible" title="营收详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="日期">
          <el-input v-model="detailForm.date" disabled />
        </el-form-item>
        <el-form-item label="佣金收入">
          <el-input v-model="detailForm.commission" disabled />
        </el-form-item>
        <el-form-item label="手续费收入">
          <el-input v-model="detailForm.fee" disabled />
        </el-form-item>
        <el-form-item label="其他收入">
          <el-input v-model="detailForm.other" disabled />
        </el-form-item>
        <el-form-item label="总收入">
          <el-input v-model="detailForm.total" disabled />
        </el-form-item>
        <el-form-item label="订单数">
          <el-input v-model="detailForm.orderCount" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 搜索表单
const searchForm = reactive({
  dateRange: [] as Date[],
  period: 'day'
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 图表引用
const trendChart = ref<HTMLElement | null>(null)
const compositionChart = ref<HTMLElement | null>(null)
let trendChartInstance: echarts.ECharts | null = null
let compositionChartInstance: echarts.ECharts | null = null

// 图表类型
const chartType = ref('line')

// 关键指标
const totalRevenue = ref('¥128,500.00')
const commissionRevenue = ref('¥85,600.00')
const feeRevenue = ref('¥32,900.00')
const otherRevenue = ref('¥10,000.00')

// 营收明细
const revenueList = ref([
  {
    date: '2026-03-30',
    commission: '¥5,200.00',
    fee: '¥1,800.00',
    other: '¥500.00',
    total: '¥7,500.00',
    orderCount: 120
  },
  {
    date: '2026-03-29',
    commission: '¥4,800.00',
    fee: '¥1,600.00',
    other: '¥400.00',
    total: '¥6,800.00',
    orderCount: 105
  },
  {
    date: '2026-03-28',
    commission: '¥5,500.00',
    fee: '¥1,900.00',
    other: '¥600.00',
    total: '¥8,000.00',
    orderCount: 130
  },
  {
    date: '2026-03-27',
    commission: '¥5,100.00',
    fee: '¥1,700.00',
    other: '¥500.00',
    total: '¥7,300.00',
    orderCount: 115
  },
  {
    date: '2026-03-26',
    commission: '¥4,900.00',
    fee: '¥1,650.00',
    other: '¥450.00',
    total: '¥7,000.00',
    orderCount: 110
  }
])

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  date: '',
  commission: '',
  fee: '',
  other: '',
  total: '',
  orderCount: ''
})

// 初始化图表
const initCharts = () => {
  // 营收趋势图表
  if (trendChart.value) {
    trendChartInstance = echarts.init(trendChart.value)
    updateTrendChart()
  }

  // 收入构成图表
  if (compositionChart.value) {
    compositionChartInstance = echarts.init(compositionChart.value)
    updateCompositionChart()
  }
}

// 更新趋势图表
const updateTrendChart = () => {
  if (!trendChartInstance) return

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}元'
    },
    legend: {
      data: ['佣金收入', '手续费收入', '其他收入', '总收入']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['3月26日', '3月27日', '3月28日', '3月29日', '3月30日']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}元'
      }
    },
    series: [
      {
        name: '佣金收入',
        type: chartType.value,
        data: [4900, 5100, 5500, 4800, 5200]
      },
      {
        name: '手续费收入',
        type: chartType.value,
        data: [1650, 1700, 1900, 1600, 1800]
      },
      {
        name: '其他收入',
        type: chartType.value,
        data: [450, 500, 600, 400, 500]
      },
      {
        name: '总收入',
        type: chartType.value,
        data: [7000, 7300, 8000, 6800, 7500]
      }
    ]
  }

  trendChartInstance.setOption(option)
}

// 更新构成图表
const updateCompositionChart = () => {
  if (!compositionChartInstance) return

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}元 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '收入构成',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 85600, name: '佣金收入' },
          { value: 32900, name: '手续费收入' },
          { value: 10000, name: '其他收入' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }

  compositionChartInstance.setOption(option)
}

// 处理图表类型变化
chartType.value = 'line'
chartType.value = 'line'

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
  // 模拟数据更新
  setTimeout(() => {
    updateTrendChart()
    updateCompositionChart()
  }, 500)
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.period = 'day'
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  Object.assign(detailForm, row)
  detailDialogVisible.value = true
}

// 处理分页
const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

// 监听窗口大小变化
const handleResize = () => {
  trendChartInstance?.resize()
  compositionChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChartInstance?.dispose()
  compositionChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.finance-revenue-container {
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

  .charts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 20px;

    .chart-card {
      .chart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .chart-container {
        height: 300px;

        .chart {
          width: 100%;
          height: 100%;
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