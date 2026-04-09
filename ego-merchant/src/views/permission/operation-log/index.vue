<template>
  <div class="operation-log-container">
    <el-card class="header-card">
      <template #header>
        <div class="card-header">
          <span>操作日志</span>
          <div class="header-actions">
            <el-select v-model="filterForm.accountType" placeholder="账号类型" clearable style="width: 120px">
              <el-option label="全部" value="" />
              <el-option label="主账号" value="main" />
              <el-option label="子账号" value="sub" />
            </el-select>
            <el-select v-model="filterForm.module" placeholder="操作模块" clearable style="width: 140px">
              <el-option label="全部模块" value="" />
              <el-option label="订单管理" value="order" />
              <el-option label="商品管理" value="product" />
              <el-option label="售后管理" value="refund" />
              <el-option label="营销活动" value="marketing" />
              <el-option label="财务管理" value="finance" />
              <el-option label="店铺设置" value="store" />
            </el-select>
            <el-date-picker
              v-model="filterForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 240px"
            />
            <el-input
              v-model="filterForm.keyword"
              placeholder="搜索操作人/操作内容"
              style="width: 180px"
              clearable
            />
            <el-button type="primary">搜索</el-button>
            <el-button>重置</el-button>
            <el-button type="success">
              <el-icon><Download /></el-icon>
              导出日志
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="logList" border stripe>
        <el-table-column prop="timestamp" label="操作时间" width="160" />
        <el-table-column prop="accountType" label="账号类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.accountType === 'main' ? 'danger' : 'primary'" size="small">
              {{ row.accountType === 'main' ? '主账号' : '子账号' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="操作账号" width="120" />
        <el-table-column prop="module" label="操作模块" width="100" align="center">
          <template #default="{ row }">
            {{ getModuleLabel(row.module) }}
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作类型" width="100" align="center" />
        <el-table-column prop="detail" label="操作内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP地址" width="130" />
        <el-table-column prop="device" label="操作设备" width="100" />
        <el-table-column label="操作" width="80" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" title="操作详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="操作时间">{{ currentLog?.timestamp }}</el-descriptions-item>
        <el-descriptions-item label="账号类型">
          <el-tag :type="currentLog?.accountType === 'main' ? 'danger' : 'primary'" size="small">
            {{ currentLog?.accountType === 'main' ? '主账号' : '子账号' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作账号">{{ currentLog?.username }}</el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ getModuleLabel(currentLog?.module || '') }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">{{ currentLog?.action }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog?.ip }}</el-descriptions-item>
        <el-descriptions-item label="操作设备" :span="2">{{ currentLog?.device }}</el-descriptions-item>
        <el-descriptions-item label="操作内容" :span="2">{{ currentLog?.detail }}</el-descriptions-item>
        <el-descriptions-item label="变更前" :span="2" v-if="currentLog?.beforeValue">
          <pre class="value-pre">{{ currentLog.beforeValue }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="变更后" :span="2" v-if="currentLog?.afterValue">
          <pre class="value-pre">{{ currentLog.afterValue }}</pre>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Download } from '@element-plus/icons-vue'

const filterForm = reactive({
  accountType: '',
  module: '',
  dateRange: [] as string[],
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 45
})

const moduleMap: Record<string, string> = {
  order: '订单管理',
  product: '商品管理',
  refund: '售后管理',
  marketing: '营销活动',
  finance: '财务管理',
  store: '店铺设置'
}

const getModuleLabel = (module: string) => {
  return moduleMap[module] || module
}

const logList = ref([
  {
    timestamp: '2024-01-15 14:32:15',
    accountType: 'sub',
    username: 'operator01',
    module: 'order',
    action: '发货',
    detail: '订单 DD202401150001 发货，顺丰快递 SF1234567890',
    ip: '192.168.1.101',
    device: 'Windows PC',
    beforeValue: '订单状态：待发货',
    afterValue: '订单状态：已发货\n快递公司：顺丰快递\n快递单号：SF1234567890'
  },
  {
    timestamp: '2024-01-15 14:25:30',
    accountType: 'main',
    username: 'admin',
    module: 'product',
    action: '编辑',
    detail: '修改商品「新疆阿克苏冰糖心苹果」价格从 ¥68 调整为 ¥65',
    ip: '192.168.1.100',
    device: 'Windows PC',
    beforeValue: '价格：¥68\n库存：256',
    afterValue: '价格：¥65\n库存：256'
  },
  {
    timestamp: '2024-01-15 13:45:20',
    accountType: 'sub',
    username: 'operator02',
    module: 'refund',
    action: '审核',
    detail: '审核通过退款申请，退款金额 ¥128.00',
    ip: '192.168.1.102',
    device: 'MacBook Pro',
    beforeValue: '退款状态：待审核',
    afterValue: '退款状态：已通过\n退款金额：¥128.00'
  },
  {
    timestamp: '2024-01-15 11:30:45',
    accountType: 'sub',
    username: 'operator01',
    module: 'order',
    action: '核销',
    detail: '核销订单 DD202401100056，团长：社区团购001',
    ip: '192.168.1.101',
    device: 'iPad',
    beforeValue: '订单状态：待核销',
    afterValue: '订单状态：已核销\n核销时间：2024-01-15 11:30:45'
  },
  {
    timestamp: '2024-01-15 10:15:00',
    accountType: 'main',
    username: 'admin',
    module: 'marketing',
    action: '创建',
    detail: '创建拼团活动「年货节水果拼团」，活动时间 2024-01-20 至 2024-02-10',
    ip: '192.168.1.100',
    device: 'Windows PC',
    beforeValue: null,
    afterValue: '活动名称：年货节水果拼团\n活动类型：拼团\n开始时间：2024-01-20\n结束时间：2024-02-10'
  },
  {
    timestamp: '2024-01-15 09:20:30',
    accountType: 'sub',
    username: 'operator03',
    module: 'product',
    action: '发布',
    detail: '发布新商品「云南高原蓝莓125g*4盒」，售价 ¥88.00',
    ip: '192.168.1.103',
    device: 'Windows PC',
    beforeValue: null,
    afterValue: '商品名称：云南高原蓝莓125g*4盒\n售价：¥88.00\n库存：500'
  },
  {
    timestamp: '2024-01-14 17:45:15',
    accountType: 'main',
    username: 'admin',
    module: 'finance',
    action: '提现',
    detail: '处理提现申请，提现金额 ¥5,000.00，已打款至尾号 8888 银行卡',
    ip: '192.168.1.100',
    device: 'Windows PC',
    beforeValue: '提现状态：待处理',
    afterValue: '提现状态：已打款\n打款时间：2024-01-14 17:45:15'
  },
  {
    timestamp: '2024-01-14 16:30:00',
    accountType: 'sub',
    username: 'operator04',
    module: 'order',
    action: '导出',
    detail: '导出2024年1月订单数据，共计 1,256 条记录',
    ip: '192.168.1.104',
    device: 'Windows PC',
    beforeValue: null,
    afterValue: '导出范围：2024-01-01 至 2024-01-31\n导出记录数：1,256'
  }
])

const detailVisible = ref(false)
const currentLog = ref<any>(null)

const handleViewDetail = (row: any) => {
  currentLog.value = row
  detailVisible.value = true
}
</script>

<style scoped lang="scss">
.operation-log-container {
  padding: 20px;
}

.header-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
  }
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.value-pre {
  margin: 0;
  font-family: inherit;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
