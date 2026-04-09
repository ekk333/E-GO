<template>
  <div class="data-trend-container">
    <el-card>
      <div class="section-header">
        <span>趋势分析</span>
        <el-select v-model="timeRange" placeholder="请选择时间范围">
          <el-option label="近7天" :value="7" />
          <el-option label="近30天" :value="30" />
        </el-select>
      </div>

      <!-- 趋势图表 -->
      <div class="charts">
        <el-card class="chart-card">
          <template #header>
            <span>订单趋势</span>
          </template>
          <div class="chart-container">
            <div ref="orderChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>成交额趋势</span>
          </template>
          <div class="chart-container">
            <div ref="amountChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>用户增长趋势</span>
          </template>
          <div class="chart-container">
            <div ref="userChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card">
          <template #header>
            <span>团长数量趋势</span>
          </template>
          <div class="chart-container">
            <div ref="promoterChart" class="chart"></div>
          </div>
        </el-card>

        <el-card class="chart-card full-width">
          <template #header>
            <span>推广业绩趋势</span>
          </template>
          <div class="chart-container">
            <div ref="promotionChart" class="chart"></div>
          </div>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 时间范围
const timeRange = ref(7)

// 图表引用
const orderChart = ref<HTMLElement | null>(null)
const amountChart = ref<HTMLElement | null>(null)
const userChart = ref<HTMLElement | null>(null)
const promoterChart = ref<HTMLElement | null>(null)
const promotionChart = ref<HTMLElement | null>(null)
let orderChartInstance: echarts.ECharts | null = null
let amountChartInstance: echarts.ECharts | null = null
let userChartInstance: echarts.ECharts | null = null
let promoterChartInstance: echarts.ECharts | null = null
let promotionChartInstance: echarts.ECharts | null = null

// 生成日期数据
const generateDateData = (days: number) => {
  const dates = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    dates.push(date.getMonth() + 1 + '/' + date.getDate())
  }
  return dates
}

// 初始化图表
const initCharts = () => {
  // 订单趋势图表
  if (orderChart.value) {
    orderChartInstance = echarts.init(orderChart.value)
    updateOrderChart()
  }

  // 成交额趋势图表
  if (amountChart.value) {
    amountChartInstance = echarts.init(amountChart.value)
    updateAmountChart()
  }

  // 用户增长趋势图表
  if (userChart.value) {
    userChartInstance = echarts.init(userChart.value)
    updateUserChart()
  }

  // 团长数量趋势图表
  if (promoterChart.value) {
    promoterChartInstance = echarts.init(promoterChart.value)
    updatePromoterChart()
  }

  // 推广业绩趋势图表
  if (promotionChart.value) {
    promotionChartInstance = echarts.init(promotionChart.value)
    updatePromotionChart()
  }
}

// 更新订单趋势图表
const updateOrderChart = () => {
  if (!orderChartInstance) return

  const dates = generateDateData(timeRange.value)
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
      data: dates
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '订单量',
        type: 'line',
        data: timeRange.value === 7 ? [1050, 1120, 980, 1250, 1320, 1180, 1258] : [1050, 1120, 980, 1250, 1320, 1180, 1258, 1320, 1450, 1380, 1520, 1480, 1620, 1580, 1720, 1680, 1820, 1780, 1920, 1880, 2020, 1980, 2120, 2080, 2220, 2180, 2320, 2280, 2420, 2380],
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

// 更新成交额趋势图表
const updateAmountChart = () => {
  if (!amountChartInstance) return

  const dates = generateDateData(timeRange.value)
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
      data: dates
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
        data: timeRange.value === 7 ? [105000, 112000, 98000, 125000, 132000, 118000, 125800] : [105000, 112000, 98000, 125000, 132000, 118000, 125800, 132000, 145000, 138000, 152000, 148000, 162000, 158000, 172000, 168000, 182000, 178000, 192000, 188000, 202000, 198000, 212000, 208000, 222000, 218000, 232000, 228000, 242000, 238000],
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

// 更新用户增长趋势图表
const updateUserChart = () => {
  if (!userChartInstance) return

  const dates = generateDateData(timeRange.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}人'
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
      data: dates
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增用户',
        type: 'line',
        data: timeRange.value === 7 ? [250, 280, 220, 310, 350, 290, 320] : [250, 280, 220, 310, 350, 290, 320, 360, 410, 380, 450, 420, 480, 450, 510, 480, 540, 510, 570, 540, 610, 580, 640, 610, 670, 640, 710, 680, 740, 710],
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(230, 162, 60, 0.3)' // 0% 处的颜色
            }, {
              offset: 1, color: 'rgba(230, 162, 60, 0.1)' // 100% 处的颜色
            }]
          }
        }
      }
    ]
  }

  userChartInstance.setOption(option)
}

// 更新团长数量趋势图表
const updatePromoterChart = () => {
  if (!promoterChartInstance) return

  const dates = generateDateData(timeRange.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}人'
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
      data: dates
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '团长数量',
        type: 'line',
        data: timeRange.value === 7 ? [2750, 2780, 2800, 2810, 2820, 2830, 2850] : [2500, 2520, 2540, 2560, 2580, 2600, 2620, 2640, 2660, 2680, 2700, 2720, 2740, 2760, 2780, 2800, 2810, 2820, 2830, 2840, 2850, 2860, 2870, 2880, 2890, 2900, 2910, 2920, 2930, 2940],
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0, color: 'rgba(245, 108, 108, 0.3)' // 0% 处的颜色
            }, {
              offset: 1, color: 'rgba(245, 108, 108, 0.1)' // 100% 处的颜色
            }]
          }
        }
      }
    ]
  }

  promoterChartInstance.setOption(option)
}

// 更新推广业绩趋势图表
const updatePromotionChart = () => {
  if (!promotionChartInstance) return

  const dates = generateDateData(timeRange.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['推广订单量', '推广成交额', '佣金收入']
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
      data: dates
    },
    yAxis: [
      {
        type: 'value',
        name: '订单量',
        position: 'left'
      },
      {
        type: 'value',
        name: '金额',
        position: 'right',
        axisLabel: {
          formatter: '{value}元'
        }
      }
    ],
    series: [
      {
        name: '推广订单量',
        type: 'line',
        data: timeRange.value === 7 ? [420, 450, 390, 500, 530, 470, 503] : [420, 450, 390, 500, 530, 470, 503, 530, 580, 550, 610, 590, 650, 630, 690, 670, 730, 710, 770, 750, 810, 790, 850, 830, 890, 870, 930, 910, 970, 950]
      },
      {
        name: '推广成交额',
        type: 'line',
        yAxisIndex: 1,
        data: timeRange.value === 7 ? [42000, 45000, 39000, 50000, 53000, 47000, 50300] : [42000, 45000, 39000, 50000, 53000, 47000, 50300, 53000, 58000, 55000, 61000, 59000, 65000, 63000, 69000, 67000, 73000, 71000, 77000, 75000, 81000, 79000, 85000, 83000, 89000, 87000, 93000, 91000, 97000, 95000]
      },
      {
        name: '佣金收入',
        type: 'line',
        yAxisIndex: 1,
        data: timeRange.value === 7 ? [4200, 4500, 3900, 5000, 5300, 4700, 5030] : [4200, 4500, 3900, 5000, 5300, 4700, 5030, 5300, 5800, 5500, 6100, 5900, 6500, 6300, 6900, 6700, 7300, 7100, 7700, 7500, 8100, 7900, 8500, 8300, 8900, 8700, 9300, 9100, 9700, 9500]
      }
    ]
  }

  promotionChartInstance.setOption(option)
}

// 监听时间范围变化
watch(timeRange, () => {
  updateOrderChart()
  updateAmountChart()
  updateUserChart()
  updatePromoterChart()
  updatePromotionChart()
})

// 监听窗口大小变化
const handleResize = () => {
  orderChartInstance?.resize()
  amountChartInstance?.resize()
  userChartInstance?.resize()
  promoterChartInstance?.resize()
  promotionChartInstance?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  orderChartInstance?.dispose()
  amountChartInstance?.dispose()
  userChartInstance?.dispose()
  promoterChartInstance?.dispose()
  promotionChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.data-trend-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .charts {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;

    .chart-card {
      &.full-width {
        grid-column: 1 / -1;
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
}
</style>