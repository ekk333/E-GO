<template>
  <div class="operation-container">
    <el-card>
      <div class="section-header">
        <span>运营分析</span>
        <el-button type="primary" @click="handleRefresh">刷新数据</el-button>
      </div>

      <!-- 运营概览 -->
      <div class="overview">
        <el-card class="overview-card">
          <div class="overview-item">
            <div class="overview-value">{{ merchantAnalysisData.totalMerchants }}</div>
            <div class="overview-label">总商家数</div>
          </div>
          <div class="overview-item">
            <div class="overview-value">{{ productAnalysisData.totalProducts }}</div>
            <div class="overview-label">总商品数</div>
          </div>
          <div class="overview-item">
            <div class="overview-value">{{ orderAnalysisData.totalOrders }}</div>
            <div class="overview-label">总订单数</div>
          </div>
          <div class="overview-item">
            <div class="overview-value">{{ orderAnalysisData.totalAmount }}</div>
            <div class="overview-label">总成交额</div>
          </div>
        </el-card>
      </div>

      <!-- 快速访问 -->
      <div class="quick-access">
        <el-card>
          <template #header>
            <span>快速访问</span>
          </template>
          <div class="quick-access-grid">
            <el-button type="primary" @click="navigateTo('merchant')" class="quick-access-btn">
              <el-icon class="icon"><Shop /></el-icon>
              <span>商家经营分析</span>
            </el-button>
            <el-button type="primary" @click="navigateTo('product')" class="quick-access-btn">
              <el-icon class="icon"><Goods /></el-icon>
              <span>商品销售分析</span>
            </el-button>
            <el-button type="primary" @click="navigateTo('promoter')" class="quick-access-btn">
              <el-icon class="icon"><UserFilled /></el-icon>
              <span>全民团长数据分析</span>
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- 数据趋势 -->
      <div class="trends">
        <el-card class="trend-card">
          <template #header>
            <span>运营数据趋势</span>
          </template>
          <div class="chart-container">
            <div ref="trendChart" class="chart"></div>
          </div>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { Shop, Goods, UserFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { get } from '@/utils/request'

const router = useRouter()

// 商家分析数据
const merchantAnalysisData = ref({
  totalMerchants: '0'
})

// 商品分析数据
const productAnalysisData = ref({
  totalProducts: '0'
})

// 订单分析数据
const orderAnalysisData = ref({
  totalOrders: '0',
  totalAmount: '¥0.00'
})

// 图表引用
const trendChart = ref<HTMLElement | null>(null)
let trendChartInstance: echarts.ECharts | null = null

// 导航到子页面
const navigateTo = (path: string) => {
  router.push(`/data/operation/${path}`)
}

// 获取平台概览数据
const getOverviewData = async () => {
  try {
    const res = await get('/data/overview')
    if (res.code === 200) {
      const data = res.data
      merchantAnalysisData.value.totalMerchants = data.totalMerchants?.toString() || '0'
      orderAnalysisData.value.totalOrders = data.totalOrders?.toString() || '0'
      orderAnalysisData.value.totalAmount = `¥${(data.totalSales || 0).toLocaleString()}.00`
    }
  } catch (error) {
    console.error('获取概览数据失败:', error)
    // 后端服务不可用时，使用模拟数据
    merchantAnalysisData.value.totalMerchants = '258'
    productAnalysisData.value.totalProducts = '12,580'
    orderAnalysisData.value.totalOrders = '1,258,000'
    orderAnalysisData.value.totalAmount = '¥125,800,000.00'
    ElMessage.warning('后端服务暂时不可用，显示模拟数据')
  }
}

// 处理刷新数据
const handleRefresh = async () => {
  await getOverviewData()
  updateTrendChart()
  ElMessage.success('数据刷新成功')
}

// 初始化图表
const initCharts = () => {
  if (trendChart.value) {
    trendChartInstance = echarts.init(trendChart.value)
    updateTrendChart()
  }
}

// 更新趋势图表
const updateTrendChart = () => {
  if (!trendChartInstance) return

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['订单量', '成交额', '商家数']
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
    yAxis: [
      {
        type: 'value',
        name: '数量',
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
        name: '订单量',
        type: 'line',
        data: [120000, 190000, 300000, 500000, 800000, 1258000]
      },
      {
        name: '成交额',
        type: 'line',
        yAxisIndex: 1,
        data: [12000000, 19000000, 30000000, 50000000, 80000000, 125800000]
      },
      {
        name: '商家数',
        type: 'line',
        data: [50, 100, 150, 200, 230, 258]
      }
    ]
  }

  trendChartInstance.setOption(option)
}

// 监听窗口大小变化
const handleResize = () => {
  trendChartInstance?.resize()
}

onMounted(async () => {
  await getOverviewData()
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChartInstance?.dispose()
})
</script>

<style lang="scss" scoped>
.operation-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .overview {
    margin-bottom: 20px;

    .overview-card {
      display: flex;
      justify-content: space-around;
      padding: 20px;

      .overview-item {
        text-align: center;

        .overview-value {
          font-size: 24px;
          font-weight: bold;
          color: #409EFF;
          margin-bottom: 5px;
        }

        .overview-label {
          font-size: 14px;
          color: #606266;
        }
      }
    }
  }

  .quick-access {
    margin-bottom: 20px;

    .quick-access-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;

      .quick-access-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 30px 0;

        .icon {
          font-size: 32px;
          margin-bottom: 10px;
        }
      }
    }
  }

  .trends {
    .trend-card {
      .chart-container {
        height: 400px;

        .chart {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}
</style>