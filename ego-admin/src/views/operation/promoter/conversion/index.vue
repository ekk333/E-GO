<template>
  <div class="operation-promoter-conversion-container">
    <el-card>
      <div class="section-header">
        <span>推广转化分析</span>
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

      <!-- 关键指标 -->
      <div class="metrics">
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ clickRate }}</div>
            <div class="metric-label">平均点击率</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ conversionRate }}</div>
            <div class="metric-label">平均转化率</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ repurchaseRate }}</div>
            <div class="metric-label">平均复购率</div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ avgOrderValue }}</div>
            <div class="metric-label">平均订单价值</div>
          </div>
        </el-card>
      </div>

      <!-- 图表展示 -->
      <div class="charts">
        <el-card class="chart-card">
          <template #header>
            <span>转化漏斗</span>
          </template>
          <div class="chart-container">
            <div ref="funnelChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>转化趋势</span>
          </template>
          <div class="chart-container">
            <div ref="trendChart" class="chart"></div>
          </div>
        </el-card>
      </div>

      <!-- 推广转化明细 -->
      <div class="data-table">
        <el-card>
          <template #header>
            <span>推广转化明细</span>
          </template>
          <el-table :data="conversionList" border stripe>
            <el-table-column prop="promoterName" label="团长名称" width="150" />
            <el-table-column prop="level" label="团长等级" width="100">
              <template #default="{ row }">
                <el-tag :type="row.level === 1 ? '' : row.level === 2 ? 'warning' : 'danger'" size="small">
                  {{ row.level === 1 ? '普通' : row.level === 2 ? '高级' : '钻石' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="clickCount" label="点击量" width="100" />
            <el-table-column prop="orderCount" label="订单量" width="100" />
            <el-table-column prop="clickRate" label="点击率" width="100">
              <template #default="{ row }">
                <span>{{ row.clickRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="conversionRate" label="转化率" width="100">
              <template #default="{ row }">
                <span>{{ row.conversionRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="repurchaseRate" label="复购率" width="100">
              <template #default="{ row }">
                <span>{{ row.repurchaseRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="avgOrderValue" label="平均订单价值" width="120" />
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
  level: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 关键指标
const clickRate = ref('8.5%')
const conversionRate = ref('3.2%')
const repurchaseRate = ref('25.8%')
const avgOrderValue = ref('¥128.50')

// 转化明细列表
const conversionList = ref([
  {
    promoterName: '团长A',
    level: 3,
    clickCount: 12500,
    orderCount: 450,
    clickRate: 12.5,
    conversionRate: 3.6,
    repurchaseRate: 32.5,
    avgOrderValue: '¥158.50'
  },
  {
    promoterName: '团长B',
    level: 2,
    clickCount: 9800,
    orderCount: 320,
    clickRate: 10.2,
    conversionRate: 3.3,
    repurchaseRate: 28.7,
    avgOrderValue: '¥138.20'
  },
  {
    promoterName: '团长C',
    level: 3,
    clickCount: 8500,
    orderCount: 280,
    clickRate: 9.8,
    conversionRate: 3.3,
    repurchaseRate: 29.1,
    avgOrderValue: '¥142.60'
  },
  {
    promoterName: '团长D',
    level: 1,
    clickCount: 7200,
    orderCount: 210,
    clickRate: 7.5,
    conversionRate: 2.9,
    repurchaseRate: 22.3,
    avgOrderValue: '¥115.80'
  },
  {
    promoterName: '团长E',
    level: 2,
    clickCount: 6500,
    orderCount: 190,
    clickRate: 8.1,
    conversionRate: 2.9,
    repurchaseRate: 24.5,
    avgOrderValue: '¥122.40'
  }
])

// 图表引用
const funnelChart = ref<HTMLElement | null>(null)
const trendChart = ref<HTMLElement | null>(null)
let funnelChartInstance: echarts.ECharts | null = null
let trendChartInstance: echarts.ECharts | null = null

// 初始化图表
const initCharts = () => {
  // 转化漏斗图表
  if (funnelChart.value) {
    funnelChartInstance = echarts.init(funnelChart.value)
    updateFunnelChart()
  }

  // 转化趋势图表
  if (trendChart.value) {
    trendChartInstance = echarts.init(trendChart.value)
    updateTrendChart()
  }
}

// 更新漏斗图
const updateFunnelChart = () => {
  if (!funnelChartInstance) return

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      data: ['曝光', '点击', '加购', '下单', '支付']
    },
    series: [
      {
        name: '转化漏斗',
        type: 'funnel',
        left: '10%',
        width: '80%',
        data: [
          { value: 100000, name: '曝光' },
          { value: 8500, name: '点击' },
          { value: 4250, name: '加购' },
          { value: 3200, name: '下单' },
          { value: 2800, name: '支付' }
        ],
        emphasis: {
          label: {
            fontSize: 16
          }
        }
      }
    ]
  }

  funnelChartInstance.setOption(option)
}

// 更新趋势图
const updateTrendChart = () => {
  if (!trendChartInstance) return

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['点击率', '转化率', '复购率']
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
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '点击率',
        type: 'line',
        data: [7.2, 7.8, 8.1, 8.3, 8.5, 8.7]
      },
      {
        name: '转化率',
        type: 'line',
        data: [2.8, 3.0, 3.1, 3.1, 3.2, 3.3]
      },
      {
        name: '复购率',
        type: 'line',
        data: [22.5, 23.1, 23.8, 24.5, 25.2, 25.8]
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
    updateFunnelChart()
    updateTrendChart()
  }, 500)
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.level = ''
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
  funnelChartInstance?.resize()
  trendChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  funnelChartInstance?.dispose()
  trendChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.operation-promoter-conversion-container {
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