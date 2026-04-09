<template>
  <div class="operation-product-category-container">
    <el-card>
      <div class="section-header">
        <span>类目销售占比</span>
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
          <el-form-item label="统计维度">
            <el-select v-model="searchForm.dimension" placeholder="请选择统计维度">
              <el-option label="销售金额" :value="'amount'" />
              <el-option label="订单量" :value="'orderCount'" />
              <el-option label="推广销量" :value="'promoterSales'" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 图表展示 -->
      <div class="charts">
        <el-card class="chart-card">
          <template #header>
            <span>类目销售占比</span>
          </template>
          <div class="chart-container">
            <div ref="pieChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>类目销售趋势</span>
          </template>
          <div class="chart-container">
            <div ref="trendChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 类目销售明细 -->
      <div class="data-table">
        <el-card>
          <template #header>
            <span>类目销售明细</span>
          </template>
          <el-table :data="categoryList" border stripe>
            <el-table-column prop="categoryName" label="类目名称" width="180" />
            <el-table-column prop="amount" label="销售金额" width="120" />
            <el-table-column prop="amountRate" label="金额占比" width="100">
              <template #default="{ row }">
                <span>{{ row.amountRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="orderCount" label="订单量" width="100" />
            <el-table-column prop="orderRate" label="订单占比" width="100">
              <template #default="{ row }">
                <span>{{ row.orderRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="promoterSales" label="推广销量" width="120" />
            <el-table-column prop="promoterRate" label="推广占比" width="100">
              <template #default="{ row }">
                <span>{{ row.promoterRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="avgOrderAmount" label="平均订单金额" width="120" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 搜索表单
const searchForm = reactive({
  dateRange: [] as Date[],
  dimension: 'amount'
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 20
})

// 类目列表
const categoryList = ref([
  {
    categoryName: '食品饮料',
    amount: '¥4,200,000.00',
    amountRate: 33.4,
    orderCount: 42000,
    orderRate: 33.4,
    promoterSales: 28000,
    promoterRate: 32.9,
    avgOrderAmount: '¥100.00'
  },
  {
    categoryName: '生鲜果蔬',
    amount: '¥3,200,000.00',
    amountRate: 25.4,
    orderCount: 32000,
    orderRate: 25.4,
    promoterSales: 22000,
    promoterRate: 25.9,
    avgOrderAmount: '¥100.00'
  },
  {
    categoryName: '日用百货',
    amount: '¥2,500,000.00',
    amountRate: 19.9,
    orderCount: 25000,
    orderRate: 19.9,
    promoterSales: 18000,
    promoterRate: 21.2,
    avgOrderAmount: '¥100.00'
  },
  {
    categoryName: '美妆个护',
    amount: '¥1,800,000.00',
    amountRate: 14.3,
    orderCount: 18000,
    orderRate: 14.3,
    promoterSales: 12000,
    promoterRate: 14.1,
    avgOrderAmount: '¥100.00'
  },
  {
    categoryName: '家居家电',
    amount: '¥880,000.00',
    amountRate: 7.0,
    orderCount: 8800,
    orderRate: 7.0,
    promoterSales: 5000,
    promoterRate: 5.9,
    avgOrderAmount: '¥100.00'
  }
])

// 图表引用
const pieChart = ref<HTMLElement | null>(null)
const trendChart = ref<HTMLElement | null>(null)
let pieChartInstance: echarts.ECharts | null = null
let trendChartInstance: echarts.ECharts | null = null

// 初始化图表
const initCharts = () => {
  // 类目销售占比图表
  if (pieChart.value) {
    pieChartInstance = echarts.init(pieChart.value)
    updatePieChart()
  }

  // 类目销售趋势图表
  if (trendChart.value) {
    trendChartInstance = echarts.init(trendChart.value)
    updateTrendChart()
  }
}

// 更新饼图
const updatePieChart = () => {
  if (!pieChartInstance) return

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
        name: '销售金额',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 4200000, name: '食品饮料' },
          { value: 3200000, name: '生鲜果蔬' },
          { value: 2500000, name: '日用百货' },
          { value: 1800000, name: '美妆个护' },
          { value: 880000, name: '家居家电' }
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

  pieChartInstance.setOption(option)
}

// 更新趋势图
const updateTrendChart = () => {
  if (!trendChartInstance) return

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}元'
    },
    legend: {
      data: ['食品饮料', '生鲜果蔬', '日用百货', '美妆个护', '家居家电']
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
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}元'
      }
    },
    series: [
      {
        name: '食品饮料',
        type: 'line',
        data: [650000, 720000, 800000, 780000, 850000, 400000]
      },
      {
        name: '生鲜果蔬',
        type: 'line',
        data: [520000, 580000, 650000, 620000, 700000, 130000]
      },
      {
        name: '日用百货',
        type: 'line',
        data: [420000, 450000, 480000, 460000, 500000, 190000]
      },
      {
        name: '美妆个护',
        type: 'line',
        data: [300000, 320000, 350000, 330000, 380000, 80000]
      },
      {
        name: '家居家电',
        type: 'line',
        data: [150000, 160000, 170000, 165000, 185000, 50000]
      }
    ]
  }

  trendChartInstance.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
  // 模拟数据更新
  setTimeout(() => {
    updatePieChart()
    updateTrendChart()
  }, 500)
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.dimension = 'amount'
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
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
  pieChartInstance?.resize()
  trendChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  pieChartInstance?.dispose()
  trendChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.operation-product-category-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .charts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 20px;

    .chart-card {
      .chart-container {
        height: 400px;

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