<template>
  <div class="operation-merchant-region-container">
    <el-card>
      <div class="section-header">
        <span>区域分析</span>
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
          <el-form-item label="区域级别">
            <el-select v-model="searchForm.regionLevel" placeholder="请选择区域级别">
              <el-option label="省" :value="1" />
              <el-option label="市" :value="2" />
              <el-option label="区/县" :value="3" />
              <el-option label="社区" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 区域数据统计 -->
      <div class="metrics">
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ totalOrderCount }}</div>
            <div class="metric-label">总订单量</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ totalAmount }}</div>
            <div class="metric-label">总成交额</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ totalPromoterCount }}</div>
            <div class="metric-label">总团长数</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ avgOrderAmount }}</div>
            <div class="metric-label">平均订单金额</div>
          </div>
        </el-card>
      </div>

      <!-- 图表展示 -->
      <div class="charts">
        <el-card class="chart-card">
          <template #header>
            <span>区域订单分布</span>
          </template>
          <div class="chart-container">
            <div ref="orderChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>区域成交额分布</span>
          </template>
          <div class="chart-container">
            <div ref="amountChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>区域团长分布</span>
          </template>
          <div class="chart-container">
            <div ref="promoterChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 热门社区列表 -->
      <div class="data-table">
        <el-card>
          <template #header>
            <span>热门社区</span>
          </template>
          <el-table :data="hotCommunityList" border stripe>
            <el-table-column label="排名" width="80" type="index" />
            <el-table-column prop="communityName" label="社区名称" width="180" />
            <el-table-column prop="orderCount" label="订单量" width="100" />
            <el-table-column prop="amount" label="成交额" width="120" />
            <el-table-column prop="promoterCount" label="团长数" width="100" />
            <el-table-column prop="avgOrderAmount" label="平均订单金额" width="120" />
            <el-table-column prop="hotScore" label="热度指数" width="100" />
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
  regionLevel: 2
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 50
})

// 关键指标
const totalOrderCount = ref('125,800')
const totalAmount = ref('¥12,580,000.00')
const totalPromoterCount = ref('2,850')
const avgOrderAmount = ref('¥99.92')

// 热门社区列表
const hotCommunityList = ref([
  {
    communityName: '阳光社区',
    orderCount: 8500,
    amount: '¥850,000.00',
    promoterCount: 120,
    avgOrderAmount: '¥100.00',
    hotScore: 98
  },
  {
    communityName: '幸福小区',
    orderCount: 7200,
    amount: '¥720,000.00',
    promoterCount: 95,
    avgOrderAmount: '¥100.00',
    hotScore: 95
  },
  {
    communityName: '和谐家园',
    orderCount: 6800,
    amount: '¥680,000.00',
    promoterCount: 88,
    avgOrderAmount: '¥100.00',
    hotScore: 92
  },
  {
    communityName: '明珠花园',
    orderCount: 6500,
    amount: '¥650,000.00',
    promoterCount: 85,
    avgOrderAmount: '¥100.00',
    hotScore: 90
  },
  {
    communityName: '绿地广场',
    orderCount: 6200,
    amount: '¥620,000.00',
    promoterCount: 80,
    avgOrderAmount: '¥100.00',
    hotScore: 88
  }
])

// 图表引用
const orderChart = ref<HTMLElement | null>(null)
const amountChart = ref<HTMLElement | null>(null)
const promoterChart = ref<HTMLElement | null>(null)
let orderChartInstance: echarts.ECharts | null = null
let amountChartInstance: echarts.ECharts | null = null
let promoterChartInstance: echarts.ECharts | null = null

// 初始化图表
const initCharts = () => {
  // 区域订单分布图表
  if (orderChart.value) {
    orderChartInstance = echarts.init(orderChart.value)
    updateOrderChart()
  }

  // 区域成交额分布图表
  if (amountChart.value) {
    amountChartInstance = echarts.init(amountChart.value)
    updateAmountChart()
  }

  // 区域团长分布图表
  if (promoterChart.value) {
    promoterChartInstance = echarts.init(promoterChart.value)
    updatePromoterChart()
  }
}

// 更新订单分布图表
const updateOrderChart = () => {
  if (!orderChartInstance) return

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '订单量',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 35000, name: '朝阳区' },
          { value: 28000, name: '海淀区' },
          { value: 22000, name: '东城区' },
          { value: 18000, name: '西城区' },
          { value: 12000, name: '丰台区' },
          { value: 10800, name: '其他' }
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

  orderChartInstance.setOption(option)
}

// 更新成交额分布图表
const updateAmountChart = () => {
  if (!amountChartInstance) return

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
        name: '成交额',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 4200000, name: '朝阳区' },
          { value: 3200000, name: '海淀区' },
          { value: 2500000, name: '东城区' },
          { value: 1800000, name: '西城区' },
          { value: 580000, name: '丰台区' },
          { value: 300000, name: '其他' }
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

  amountChartInstance.setOption(option)
}

// 更新团长分布图表
const updatePromoterChart = () => {
  if (!promoterChartInstance) return

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '团长数',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 850, name: '朝阳区' },
          { value: 720, name: '海淀区' },
          { value: 580, name: '东城区' },
          { value: 420, name: '西城区' },
          { value: 280, name: '丰台区' },
          { value: 10, name: '其他' }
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

  promoterChartInstance.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  ElMessage.success('查询成功')
  // 模拟数据更新
  setTimeout(() => {
    updateOrderChart()
    updateAmountChart()
    updatePromoterChart()
  }, 500)
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.regionLevel = 2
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
  orderChartInstance?.resize()
  amountChartInstance?.resize()
  promoterChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  orderChartInstance?.dispose()
  amountChartInstance?.dispose()
  promoterChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.operation-merchant-region-container {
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
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 20px;

    .chart-card {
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