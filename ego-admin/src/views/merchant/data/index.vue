<template>
  <div class="merchant-data-container">
    <el-tabs v-model="activeTab">
      <!-- 数据隔离配置 -->
      <el-tab-pane label="数据隔离配置" name="isolation">
        <el-card>
          <el-alert
            title="数据隔离说明"
            type="info"
            description="所有业务数据表均已绑定商户 ID 字段，确保各商家数据互不干扰。修改配置需谨慎操作。"
            :closable="false"
            style="margin-bottom: 20px"
          />
          <el-table :data="tableList" border stripe>
            <el-table-column prop="tableName" label="表名" width="200" />
            <el-table-column prop="tableComment" label="表说明" min-width="150" />
            <el-table-column prop="tenantColumn" label="商户列" width="150" />
            <el-table-column prop="status" label="隔离状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status ? 'success' : 'danger'">
                  {{ row.status ? '已隔离' : '未隔离' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleToggleIsolation(row)">
                  {{ row.status ? '取消隔离' : '启用隔离' }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 数据备份与恢复 -->
      <el-tab-pane label="数据备份与恢复" name="backup">
        <el-card>
          <div class="search-bar">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="商户名称">
                <el-input v-model="searchForm.merchantName" placeholder="请输入商户名称" clearable />
              </el-form-item>
              <el-form-item label="备份类型">
                <el-select v-model="searchForm.backupType" placeholder="请选择类型" clearable>
                  <el-option label="自动备份" value="auto" />
                  <el-option label="手动备份" value="manual" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button type="success" @click="handleBackup">立即备份</el-button>
              </el-form-item>
            </el-form>
          </div>
          <el-table :data="backupList" border stripe>
            <el-table-column prop="merchantName" label="商户名称" min-width="150" />
            <el-table-column prop="backupType" label="备份类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.backupType === 'auto' ? 'info' : 'primary'">
                  {{ row.backupType === 'auto' ? '自动备份' : '手动备份' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="backupTime" label="备份时间" width="180" />
            <el-table-column prop="dataSize" label="数据大小" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'success' ? 'success' : 'warning'">
                  {{ row.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewBackup(row)">查看</el-button>
                <el-button link type="warning" @click="handleRestore(row)">恢复</el-button>
                <el-button link type="success" @click="handleExport(row)">导出</el-button>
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
      </el-tab-pane>

      <!-- 商户数据统计 -->
      <el-tab-pane label="商户数据统计" name="statistics">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card>
              <div class="stat-card">
                <div class="stat-icon" style="background: #409EFF">
                  <el-icon><DataLine /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ stats.totalMerchants }}</div>
                  <div class="stat-label">商户总数</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card>
              <div class="stat-card">
                <div class="stat-icon" style="background: #67C23A">
                  <el-icon><DataBoard /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ stats.totalDataSize }}</div>
                  <div class="stat-label">总数据量 (GB)</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card>
              <div class="stat-card">
                <div class="stat-icon" style="background: #E6A23C">
                  <el-icon><Monitor /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ stats.totalApiCalls }}</div>
                  <div class="stat-label">总接口调用 (万次)</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card>
              <div class="stat-card">
                <div class="stat-icon" style="background: #F56C6C">
                  <el-icon><TrendCharts /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ stats.totalPromoters }}</div>
                  <div class="stat-label">团长总数</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-card style="margin-top: 20px">
          <template #header>
            <span>商户数据存储量 TOP10</span>
          </template>
          <el-table :data="storageStats" border stripe>
            <el-table-column prop="rank" label="排名" width="80" />
            <el-table-column prop="merchantName" label="商户名称" min-width="150" />
            <el-table-column prop="dataSize" label="存储量 (MB)" width="120" />
            <el-table-column prop="apiCalls" label="接口调用 (次)" width="120" />
            <el-table-column prop="resourceUsage" label="资源占用" width="120">
              <template #default="{ row }">
                <el-progress :percentage="row.resourceUsage" :status="row.resourceUsage > 80 ? 'exception' : ''" />
              </template>
            </el-table-column>
            <el-table-column prop="promoterCount" label="团长数" width="100" />
            <el-table-column prop="promotionData" label="推广数据" width="100" />
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 数据恢复确认对话框 -->
    <el-dialog v-model="restoreVisible" title="数据恢复确认" width="500px">
      <el-alert
        title="警告"
        type="warning"
        description="数据恢复操作将覆盖当前数据，此操作不可逆，请谨慎操作！"
        :closable="false"
        style="margin-bottom: 20px"
      />
      <p>确定要恢复商户 <strong>{{ currentBackup?.merchantName }}</strong> 的备份数据吗？</p>
      <p>备份时间：{{ currentBackup?.backupTime }}</p>
      <p>数据大小：{{ currentBackup?.dataSize }}</p>
      <template #footer>
        <el-button @click="restoreVisible = false">取消</el-button>
        <el-button type="danger" @click="handleRestoreConfirm">确定恢复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { DataLine, DataBoard, Monitor, TrendCharts } from '@element-plus/icons-vue'

const activeTab = ref('statistics')

const searchForm = reactive({
  merchantName: '',
  backupType: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 50
})

const tableList = ref([
  { tableName: 't_merchant', tableComment: '商家表', tenantColumn: 'merchant_id', status: true },
  { tableName: 't_product', tableComment: '商品表', tenantColumn: 'merchant_id', status: true },
  { tableName: 't_order', tableComment: '订单表', tenantColumn: 'merchant_id', status: true },
  { tableName: 't_promoter', tableComment: '团长表', tenantColumn: 'merchant_id', status: true },
  { tableName: 't_user', tableComment: '用户表', tenantColumn: 'merchant_id', status: true }
])

const backupList = ref([
  { id: 1, merchantName: '某某社区超市', backupType: 'auto', backupTime: '2024-01-20 02:00:00', dataSize: '125MB', status: 'success' },
  { id: 2, merchantName: '便利小店', backupType: 'manual', backupTime: '2024-01-19 15:30:00', dataSize: '89MB', status: 'success' },
  { id: 3, merchantName: '生鲜果蔬店', backupType: 'auto', backupTime: '2024-01-20 02:00:00', dataSize: '156MB', status: 'success' }
])

const stats = reactive({
  totalMerchants: 56,
  totalDataSize: 8.5,
  totalApiCalls: 125.6,
  totalPromoters: 1234
})

const storageStats = ref([
  { rank: 1, merchantName: '某某社区超市', dataSize: 1250, apiCalls: 15680, resourceUsage: 75, promoterCount: 156, promotionData: 2340 },
  { rank: 2, merchantName: '便利小店', dataSize: 890, apiCalls: 12450, resourceUsage: 65, promoterCount: 120, promotionData: 1890 },
  { rank: 3, merchantName: '生鲜果蔬店', dataSize: 1560, apiCalls: 18920, resourceUsage: 82, promoterCount: 198, promotionData: 3120 }
])

const restoreVisible = ref(false)
const currentBackup = ref<any>(null)

const handleSearch = () => {
  ElMessage.success('查询成功')
}

const handleBackup = () => {
  ElMessageBox.confirm('确定要立即备份所有商户数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('备份任务已启动')
  })
}

const handleViewBackup = (row: any) => {
  ElMessage.info('查看备份详情')
}

const handleRestore = (row: any) => {
  currentBackup.value = { ...row }
  restoreVisible.value = true
}

const handleRestoreConfirm = () => {
  restoreVisible.value = false
  ElMessage.success('数据恢复成功')
}

const handleExport = (row: any) => {
  ElMessage.success('正在导出数据...')
}

const handleToggleIsolation = (row: any) => {
  const action = row.status ? '取消隔离' : '启用隔离'
  ElMessageBox.confirm(`确定要${action}该表的数据隔离吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = !row.status
    ElMessage.success(`${action}成功`)
  })
}

const handleSizeChange = () => {
  ElMessage.success('加载数据中...')
}

const handlePageChange = () => {
  ElMessage.success('加载数据中...')
}

onMounted(() => {
  ElMessage.success('数据加载完成')
})
</script>

<style lang="scss" scoped>
.merchant-data-container {
  .search-bar {
    margin-bottom: 20px;
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }

  .stat-card {
    display: flex;
    align-items: center;

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 28px;
    }

    .stat-content {
      margin-left: 15px;

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #333;
      }

      .stat-label {
        font-size: 14px;
        color: #999;
        margin-top: 5px;
      }
    }
  }
}
</style>
