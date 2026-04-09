<template>
  <div class="data-core-container">
    <el-card>
      <div class="section-header">
        <span>核心数据</span>
        <el-button type="primary" @click="handleRefresh">刷新数据</el-button>
      </div>

      <!-- 今日核心指标 -->
      <div class="metrics">
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ todayOrderCount }}</div>
            <div class="metric-label">今日订单量</div>
            <div class="metric-change" :class="todayOrderChange > 0 ? 'up' : 'down'">
              {{ todayOrderChange > 0 ? '+' : '' }}{{ todayOrderChange }}%
            </div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ todayAmount }}</div>
            <div class="metric-label">今日成交额</div>
            <div class="metric-change" :class="todayAmountChange > 0 ? 'up' : 'down'">
              {{ todayAmountChange > 0 ? '+' : '' }}{{ todayAmountChange }}%
            </div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ activeMerchantCount }}</div>
            <div class="metric-label">活跃商家数</div>
            <div class="metric-change" :class="activeMerchantChange > 0 ? 'up' : 'down'">
              {{ activeMerchantChange > 0 ? '+' : '' }}{{ activeMerchantChange }}%
            </div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ activeUserCount }}</div>
            <div class="metric-label">活跃用户数</div>
            <div class="metric-change" :class="activeUserChange > 0 ? 'up' : 'down'">
              {{ activeUserChange > 0 ? '+' : '' }}{{ activeUserChange }}%
            </div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ promoterCount }}</div>
            <div class="metric-label">全民团长数</div>
            <div class="metric-change" :class="promoterChange > 0 ? 'up' : 'down'">
              {{ promoterChange > 0 ? '+' : '' }}{{ promoterChange }}%
            </div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ refundRate }}</div>
            <div class="metric-label">退款率</div>
            <div class="metric-change" :class="refundRateChange > 0 ? 'down' : 'up'">
              {{ refundRateChange > 0 ? '+' : '' }}{{ refundRateChange }}%
            </div>
          </div>
        </el-card>
        <el-card class="metric-card">
          <div class="metric-item">
            <div class="metric-value">{{ promoterOrderRate }}</div>
            <div class="metric-label">推广订单占比</div>
            <div class="metric-change" :class="promoterOrderRateChange > 0 ? 'up' : 'down'">
              {{ promoterOrderRateChange > 0 ? '+' : '' }}{{ promoterOrderRateChange }}%
            </div>
          </div>
        </el-card>
      </div>

      <!-- 关键业务数据 -->
      <div class="business-data">
        <el-card>
          <template #header>
            <span>关键业务数据</span>
          </template>
          <div class="data-grid">
            <div class="data-item">
              <div class="data-label">总商家数</div>
              <div class="data-value">{{ totalMerchantCount }}</div>
            </div>
            <div class="data-item">
              <div class="data-label">总商品数</div>
              <div class="data-value">{{ totalProductCount }}</div>
            </div>
            <div class="data-item">
              <div class="data-label">总用户数</div>
              <div class="data-value">{{ totalUserCount }}</div>
            </div>
            <div class="data-item">
              <div class="data-label">总订单数</div>
              <div class="data-value">{{ totalOrderCount }}</div>
            </div>
            <div class="data-item">
              <div class="data-label">总成交额</div>
              <div class="data-value">{{ totalAmount }}</div>
            </div>
            <div class="data-item">
              <div class="data-label">总佣金发放</div>
              <div class="data-value">{{ totalCommission }}</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 数据概览图表 -->
      <div class="charts">
        <el-card class="chart-card">
          <template #header>
            <span>今日订单趋势</span>
          </template>
          <div class="chart-container">
            <div ref="orderChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>今日成交趋势</span>
          </template>
          <div class="chart-container">
            <div ref="amountChart" class="chart"></div>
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

// 今日核心指标
const todayOrderCount = ref('1,258')
const todayAmount = ref('¥125,800.00')
const activeMerchantCount = ref('85')
const activeUserCount = ref('5,280')
const promoterCount = ref('2,850')
const refundRate = ref('2.5%')
const promoterOrderRate = ref('35.8%')

// 环比变化
const todayOrderChange = ref(12.5)
const todayAmountChange = ref(15.2)
const activeMerchantChange = ref(5.2)
const activeUserChange = ref(8.8)
const promoterChange = ref(3.5)
const refundRateChange = ref(-0.5)
const promoterOrderRateChange = ref(2.1)

// 关键业务数据
const totalMerchantCount = ref('258')
const totalProductCount = ref('12,580')
const totalUserCount = ref('125,800')
const totalOrderCount = ref('1,258,000')
const totalAmount = ref('¥125,800,000.00')
const totalCommission = ref('¥12,580,000.00')

// 图表引用
const orderChart = ref<HTMLElement | null>(null)
const amountChart = ref<HTMLElement | null>(null)
let orderChartInstance: echarts.ECharts | null = null
let amountChartInstance: echarts.ECharts | null = null

// 初始化图表
const initCharts = () => {
  // 今日订单趋势图表
  if (orderChart.value) {
    orderChartInstance = echarts.init(orderChart.value)
    updateOrderChart()
  }

  // 今日成交趋势图表
  if (amountChart.value) {
    amountChartInstance = echarts.init(amountChart.value)
    updateAmountChart()
  }
}

// 更新订单趋势图表
const updateOrderChart = () => {
  if (!orderChartInstance) return

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}单'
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
      data: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '订单量',
        type: 'line',
        data: [50, 30, 40, 120, 200, 250, 300, 268],
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(64, 158, 255, 0.3)' // 0% 处的颜色
            }, {
              offset: 1, color: 'rgba(64, 158, 255, 0.1)' // 100% 处的颜色
            }]
          }
        }
      }
    ]
  }

  orderChartInstance.setOption(option)
}

// 更新成交趋势图表
const updateAmountChart = () => {
  if (!amountChartInstance) return

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}元'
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
      data: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}元'
      }
    },
    series: [
      {
        name: '成交额',
        type: 'line',
        data: [5000, 3000, 4000, 12000, 20000, 25000, 30000, 26800],
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(103, 194, 58, 0.3)' // 0% 处的颜色
            }, {
              offset: 1, color: 'rgba(103, 194, 58, 0.1)' // 100% 处的颜色
            }]
          }
        }
      }
    ]
  }

  amountChartInstance.setOption(option)
}

// 处理刷新数据
const handleRefresh = () => {
  ElMessage.success('数据刷新成功')
  // 模拟数据更新
  setTimeout(() => {
    updateOrderChart()
    updateAmountChart()
  }, 500)
}

// 监听窗口大小变化
const handleResize = () => {
  orderChartInstance?.resize()
  amountChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  orderChartInstance?.dispose()
  amountChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.data-core-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .metrics {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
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
          margin-bottom: 5px;
        }

        .metric-change {
          font-size: 12px;
          &.up {
            color: #67C23A;
          }
          &.down {
            color: #F56C6C;
          }
        }
      }
    }
  }

  .business-data {
    margin-bottom: 20px;

    .data-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 20px;

      .data-item {
        text-align: center;

        .data-label {
          font-size: 14px;
          color: #606266;
          margin-bottom: 10px;
        }

        .data-value {
          font-size: 20px;
          font-weight: bold;
          color: #409EFF;
        }
      }
    }
  }

  .charts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;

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
}
</style>