<template>
  <div class="system-monitor-container">
    <el-card>
      <div class="section-header">
        <span>系统监控</span>
      </div>

      <!-- 服务器性能指标 -->
      <div class="monitor-section">
        <h3>服务器性能指标</h3>
        <div class="metrics-grid">
          <el-card class="metric-card">
            <div class="metric-header">
              <span>CPU使用率</span>
              <el-tag :type="getCpuStatusTag(cpuUsage)">{{ cpuUsage }}%</el-tag>
            </div>
            <div class="metric-chart">
              <el-progress :percentage="cpuUsage" :status="getCpuStatus(cpuUsage)" />
            </div>
          </el-card>
          
          <el-card class="metric-card">
            <div class="metric-header">
              <span>内存使用率</span>
              <el-tag :type="getMemoryStatusTag(memoryUsage)">{{ memoryUsage }}%</el-tag>
            </div>
            <div class="metric-chart">
              <el-progress :percentage="memoryUsage" :status="getMemoryStatus(memoryUsage)" />
            </div>
          </el-card>
          
          <el-card class="metric-card">
            <div class="metric-header">
              <span>磁盘空间使用率</span>
              <el-tag :type="getDiskStatusTag(diskUsage)">{{ diskUsage }}%</el-tag>
            </div>
            <div class="metric-chart">
              <el-progress :percentage="diskUsage" :status="getDiskStatus(diskUsage)" />
            </div>
          </el-card>
        </div>
      </div>

      <!-- 接口响应时间 -->
      <div class="monitor-section">
        <h3>接口响应时间</h3>
        <div class="interface-response">
          <el-table :data="interfaceResponseList" border stripe>
            <el-table-column prop="interface" label="接口路径" min-width="200" />
            <el-table-column prop="responseTime" label="响应时间(ms)" width="150">
              <template #default="{ row }">
                <el-tag :type="getResponseTimeTag(row.responseTime)">{{ row.responseTime }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === '正常' ? 'success' : 'danger'">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastCheck" label="最后检查时间" width="180" />
          </el-table>
        </div>
      </div>

      <!-- 系统异常报错 -->
      <div class="monitor-section">
        <h3>系统异常报错</h3>
        <div class="error-log">
          <el-table :data="errorLogList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="errorType" label="错误类型" width="150" />
            <el-table-column prop="errorMessage" label="错误信息" min-width="300" />
            <el-table-column prop="occurTime" label="发生时间" width="180" />
            <el-table-column prop="location" label="错误位置" width="200" />
          </el-table>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// 服务器性能指标
const cpuUsage = ref(45)
const memoryUsage = ref(68)
const diskUsage = ref(72)

// 接口响应时间列表
const interfaceResponseList = ref([
  { interface: '/api/user/login', responseTime: 120, status: '正常', lastCheck: '2026-03-30 10:00:00' },
  { interface: '/api/merchant/list', responseTime: 250, status: '正常', lastCheck: '2026-03-30 10:00:00' },
  { interface: '/api/product/detail', responseTime: 80, status: '正常', lastCheck: '2026-03-30 10:00:00' },
  { interface: '/api/order/list', responseTime: 350, status: '正常', lastCheck: '2026-03-30 10:00:00' },
  { interface: '/api/finance/settlement', responseTime: 500, status: '警告', lastCheck: '2026-03-30 10:00:00' }
])

// 系统异常报错列表
const errorLogList = ref([
  { id: 1, errorType: 'API错误', errorMessage: '数据库连接超时', occurTime: '2026-03-30 09:30:00', location: 'FinanceService.java:120' },
  { id: 2, errorType: '系统错误', errorMessage: '内存不足', occurTime: '2026-03-30 08:45:00', location: 'SystemMonitor.java:85' },
  { id: 3, errorType: '网络错误', errorMessage: '外部接口调用失败', occurTime: '2026-03-30 08:00:00', location: 'PaymentService.java:210' }
])

// 获取CPU状态标签
const getCpuStatus = (usage: number) => {
  if (usage > 80) return 'exception'
  if (usage > 60) return 'warning'
  return ''
}

const getCpuStatusTag = (usage: number) => {
  if (usage > 80) return 'danger'
  if (usage > 60) return 'warning'
  return 'success'
}

// 获取内存状态标签
const getMemoryStatus = (usage: number) => {
  if (usage > 85) return 'exception'
  if (usage > 70) return 'warning'
  return ''
}

const getMemoryStatusTag = (usage: number) => {
  if (usage > 85) return 'danger'
  if (usage > 70) return 'warning'
  return 'success'
}

// 获取磁盘状态标签
const getDiskStatus = (usage: number) => {
  if (usage > 90) return 'exception'
  if (usage > 80) return 'warning'
  return ''
}

const getDiskStatusTag = (usage: number) => {
  if (usage > 90) return 'danger'
  if (usage > 80) return 'warning'
  return 'success'
}

// 获取响应时间标签
const getResponseTimeTag = (time: number) => {
  if (time > 500) return 'danger'
  if (time > 300) return 'warning'
  return 'success'
}

// 模拟实时数据更新
onMounted(() => {
  setInterval(() => {
    // 模拟CPU使用率波动
    cpuUsage.value = Math.max(30, Math.min(90, cpuUsage.value + (Math.random() - 0.5) * 10))
    // 模拟内存使用率波动
    memoryUsage.value = Math.max(50, Math.min(85, memoryUsage.value + (Math.random() - 0.5) * 5))
    // 模拟磁盘使用率缓慢增长
    diskUsage.value = Math.min(95, diskUsage.value + 0.01)
  }, 3000)
})
</script>

<style lang="scss" scoped>
.system-monitor-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .monitor-section {
    margin-bottom: 30px;

    h3 {
      margin: 0 0 15px 0;
      font-size: 16px;
      font-weight: 500;
    }
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;

    .metric-card {
      .metric-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
      }

      .metric-chart {
        margin-top: 10px;
      }
    }
  }

  .interface-response,
  .error-log {
    margin-top: 10px;
  }
}
</style>