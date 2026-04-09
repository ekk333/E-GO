<template>
  <div class="after-sale-list-container">
    <el-card class="filter-card">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="退款申请" name="refund" />
        <el-tab-pane label="退货申请" name="return" />
        <el-tab-pane label="待处理" name="pending" />
        <el-tab-pane label="已完成" name="completed" />
      </el-tabs>

      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="售后类型">
          <el-select v-model="filterForm.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="退款" :value="1" />
            <el-option label="退货退款" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="待审核" :value="1" />
            <el-option label="审核通过" :value="2" />
            <el-option label="审核拒绝" :value="3" />
            <el-option label="待退货" :value="4" />
            <el-option label="待收货" :value="5" />
            <el-option label="已完成" :value="6" />
          </el-select>
        </el-form-item>
        <el-form-item label="推广订单">
          <el-select v-model="filterForm.isPromotion" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="是" :value="1" />
            <el-option label="否" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="afterSaleList" border stripe v-loading="loading">
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-spec">{{ row.spec }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="售后类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'primary' : 'warning'" size="small">
              {{ row.type === 1 ? '退款' : '退货退款' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="退款金额" width="120" align="center">
          <template #default="{ row }">
            <span class="refund-amount">¥{{ row.refundAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="推广订单" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.isPromotion" type="success" size="small">是</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="申请原因" min-width="120" show-overflow-tooltip />
        <el-table-column prop="createTime" label="申请时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 1"
              type="success"
              link
              size="small"
              @click="handleApprove(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.status === 4"
              type="primary"
              link
              size="small"
              @click="handleConfirmReturn(row)"
            >
              确认收货
            </el-button>
            <el-button
              v-if="row.status === 5"
              type="success"
              link
              size="small"
              @click="handleRefund(row)"
            >
              退款
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="售后详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="售后单号">{{ currentItem?.id }}</el-descriptions-item>
        <el-descriptions-item label="订单编号">{{ currentItem?.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="售后类型">
          <el-tag :type="currentItem?.type === 1 ? 'primary' : 'warning'" size="small">
            {{ currentItem?.type === 1 ? '退款' : '退货退款' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusType(currentItem?.status || 0)" size="small">
            {{ getStatusText(currentItem?.status || 0) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="退款金额">¥{{ currentItem?.refundAmount }}</el-descriptions-item>
        <el-descriptions-item label="推广订单">
          <el-tag v-if="currentItem?.isPromotion" type="success" size="small">是</el-tag>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="申请原因" :span="2">{{ currentItem?.reason }}</el-descriptions-item>
        <el-descriptions-item label="用户说明" :span="2">{{ currentItem?.userNote || '无' }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ currentItem?.createTime }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ currentItem?.handleTime || '待处理' }}</el-descriptions-item>
      </el-descriptions>

      <div class="evidence-section" v-if="currentItem?.evidence?.length">
        <div class="section-title">用户凭证</div>
        <div class="evidence-list">
          <div
            v-for="(img, index) in currentItem?.evidence"
            :key="index"
            class="evidence-item"
          >
            <div class="evidence-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <div class="promotion-info" v-if="currentItem?.isPromotion">
        <div class="section-title">推广信息</div>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="推广人">{{ currentItem?.promoterName }}</el-descriptions-item>
          <el-descriptions-item label="佣金比例">{{ currentItem?.commissionRate }}%</el-descriptions-item>
          <el-descriptions-item label="订单佣金">¥{{ currentItem?.commission }}</el-descriptions-item>
          <el-descriptions-item label="待扣减佣金">¥{{ currentItem?.pendingCommission }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <div class="return-address" v-if="currentItem?.returnAddress">
        <div class="section-title">退货地址</div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="收货人">{{ currentItem?.returnAddress.contact }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentItem?.returnAddress.phone }}</el-descriptions-item>
          <el-descriptions-item label="地址">{{ currentItem?.returnAddress.address }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <el-dialog v-model="approveDialogVisible" title="审核售后申请" width="500px">
      <el-form :model="approveForm" label-width="100px">
        <el-form-item label="售后单号">
          <span>{{ approveForm.id }}</span>
        </el-form-item>
        <el-form-item label="订单编号">
          <span>{{ approveForm.orderNo }}</span>
        </el-form-item>
        <el-form-item label="售后类型">
          <el-tag :type="approveForm.type === 1 ? 'primary' : 'warning'" size="small">
            {{ approveForm.type === 1 ? '退款' : '退货退款' }}
          </el-tag>
        </el-form-item>
        <el-form-item label="退款金额">
          <span class="refund-amount">¥{{ approveForm.refundAmount }}</span>
        </el-form-item>
        <el-form-item label="审核结果">
          <el-radio-group v-model="approveForm.result">
            <el-radio :value="1">同意</el-radio>
            <el-radio :value="2">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="拒绝原因" v-if="approveForm.result === 2">
          <el-input v-model="approveForm.rejectReason" type="textarea" :rows="3" placeholder="请输入拒绝原因" />
        </el-form-item>
        <el-form-item label="退货地址" v-if="approveForm.result === 1 && approveForm.type === 2">
          <el-input v-model="approveForm.returnAddress" placeholder="请输入退货地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitApprove">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="refundDialogVisible" title="确认退款" width="500px">
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="售后单号">
          <span>{{ refundForm.id }}</span>
        </el-form-item>
        <el-form-item label="订单编号">
          <span>{{ refundForm.orderNo }}</span>
        </el-form-item>
        <el-form-item label="退款金额">
          <span class="refund-amount">¥{{ refundForm.refundAmount }}</span>
        </el-form-item>
        <el-form-item label="退款方式">
          <el-radio-group v-model="refundForm.method">
            <el-radio value="original">原路退回</el-radio>
            <el-radio value="balance">余额退回</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRefund">确认退款</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

interface AfterSaleItem {
  id: number
  orderNo: string
  productName: string
  spec: string
  type: number
  refundAmount: number
  isPromotion: boolean
  status: number
  reason: string
  userNote?: string
  createTime: string
  handleTime?: string
  evidence?: string[]
  promoterName?: string
  commissionRate?: number
  commission?: number
  pendingCommission?: number
  returnAddress?: {
    contact: string
    phone: string
    address: string
  }
}

const activeTab = ref('all')
const loading = ref(false)
const afterSaleList = ref<AfterSaleItem[]>([])
const detailDialogVisible = ref(false)
const approveDialogVisible = ref(false)
const refundDialogVisible = ref(false)
const currentItem = ref<AfterSaleItem | null>(null)

const filterForm = reactive({
  orderNo: '',
  type: 0,
  status: 0,
  isPromotion: 0,
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const approveForm = reactive({
  id: 0,
  orderNo: '',
  type: 1,
  result: 1,
  refundAmount: 0,
  rejectReason: '',
  returnAddress: ''
})

const refundForm = reactive({
  id: 0,
  orderNo: '',
  refundAmount: 0,
  method: 'original'
})

const mockData: AfterSaleItem[] = [
  {
    id: 1001,
    orderNo: 'DD202401150001',
    productName: '新疆阿克苏冰糖心苹果',
    spec: '10斤装 大果',
    type: 1,
    refundAmount: 68.00,
    isPromotion: true,
    status: 1,
    reason: '商品损坏',
    userNote: '收到商品有磕碰损坏',
    createTime: '2024-01-15 14:30:25',
    evidence: [],
    promoterName: '张三',
    commissionRate: 10,
    commission: 6.80,
    pendingCommission: 6.80
  },
  {
    id: 1002,
    orderNo: 'DD202401140001',
    productName: '内蒙古风干牛肉干',
    spec: '500g/袋 五香味',
    type: 2,
    refundAmount: 128.00,
    isPromotion: false,
    status: 4,
    reason: '不喜欢',
    userNote: '',
    createTime: '2024-01-14 10:20:15',
    evidence: [],
    returnAddress: {
      contact: '王经理',
      phone: '138****1234',
      address: '上海市浦东新区某某路100号'
    }
  },
  {
    id: 1003,
    orderNo: 'DD202401130001',
    productName: '云南高原蓝莓',
    spec: '125g*4盒',
    type: 1,
    refundAmount: 88.00,
    isPromotion: true,
    status: 5,
    reason: '未收到货',
    userNote: '物流停滞多天',
    createTime: '2024-01-13 09:15:30',
    promoterName: '李四',
    commissionRate: 10,
    commission: 8.80,
    pendingCommission: 8.80
  },
  {
    id: 1004,
    orderNo: 'DD202401120001',
    productName: '阳澄湖大闸蟹',
    spec: '888型 公4两母3两',
    type: 2,
    refundAmount: 388.00,
    isPromotion: false,
    status: 6,
    reason: '商品变质',
    userNote: '收到时已死亡',
    createTime: '2024-01-12 16:45:10',
    handleTime: '2024-01-12 18:30:00'
  },
  {
    id: 1005,
    orderNo: 'DD202401110001',
    productName: '东北五常大米',
    spec: '10kg装 有机稻花香',
    type: 1,
    refundAmount: 88.00,
    isPromotion: false,
    status: 3,
    reason: '重复下单',
    userNote: '',
    createTime: '2024-01-11 11:20:45',
    handleTime: '2024-01-11 14:00:00'
  }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    1: 'warning',
    2: 'success',
    3: 'danger',
    4: 'primary',
    5: 'info',
    6: 'success'
  }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    1: '待审核',
    2: '审核通过',
    3: '审核拒绝',
    4: '待退货',
    5: '待收货',
    6: '已完成'
  }
  return texts[status] || '未知'
}

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    afterSaleList.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

const handleTabChange = () => {
  pagination.page = 1
  fetchData()
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.orderNo = ''
  filterForm.type = 0
  filterForm.status = 0
  filterForm.isPromotion = 0
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

const handleView = (row: AfterSaleItem) => {
  currentItem.value = row
  detailDialogVisible.value = true
}

const handleApprove = (row: AfterSaleItem) => {
  Object.assign(approveForm, {
    id: row.id,
    orderNo: row.orderNo,
    type: row.type,
    result: 1,
    refundAmount: row.refundAmount,
    rejectReason: '',
    returnAddress: ''
  })
  approveDialogVisible.value = true
}

const submitApprove = () => {
  if (approveForm.result === 2 && !approveForm.rejectReason) {
    ElMessage.warning('请输入拒绝原因')
    return
  }
  if (approveForm.result === 1 && approveForm.type === 2 && !approveForm.returnAddress) {
    ElMessage.warning('请输入退货地址')
    return
  }

  const item = afterSaleList.value.find(i => i.id === approveForm.id)
  if (item) {
    if (approveForm.result === 1) {
      item.status = item.type === 1 ? 6 : 4
      item.handleTime = new Date().toLocaleString()
      if (item.type === 1) {
        ElMessage.success('退款申请已通过，款项将原路退回')
      } else {
        ElMessage.success('退货申请已通过，请等待用户退货')
      }
    } else {
      item.status = 3
      item.handleTime = new Date().toLocaleString()
      ElMessage.success('已拒绝售后申请')
    }
  }
  approveDialogVisible.value = false
}

const handleConfirmReturn = (row: AfterSaleItem) => {
  ElMessageBox.confirm('确认已收到退货商品？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    row.status = 5
    ElMessage.success('已确认收货，请进行退款操作')
  }).catch(() => {})
}

const handleRefund = (row: AfterSaleItem) => {
  Object.assign(refundForm, {
    id: row.id,
    orderNo: row.orderNo,
    refundAmount: row.refundAmount,
    method: 'original'
  })
  refundDialogVisible.value = true
}

const submitRefund = () => {
  const item = afterSaleList.value.find(i => i.id === refundForm.id)
  if (item) {
    item.status = 6
    item.handleTime = new Date().toLocaleString()
    if (item.isPromotion && item.pendingCommission) {
      ElMessage.success(`退款成功，金额 ${refundForm.refundAmount} 元已${refundForm.method === 'original' ? '原路退回' : '退回余额'}，已同步扣减推广佣金 ${item.pendingCommission} 元`)
    } else {
      ElMessage.success(`退款成功，金额 ${refundForm.refundAmount} 元已${refundForm.method === 'original' ? '原路退回' : '退回余额'}`)
    }
  }
  refundDialogVisible.value = false
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.after-sale-list-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;

  .product-image-placeholder {
    width: 50px;
    height: 50px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 20px;
    flex-shrink: 0;
  }

  .product-detail {
    .product-name {
      font-size: 14px;
      color: #303133;
    }

    .product-spec {
      font-size: 12px;
      color: #909399;
    }
  }
}

.refund-amount {
  font-size: 14px;
  font-weight: 600;
  color: #f56c6c;
}

.evidence-section,
.promotion-info,
.return-address {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eee;

  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 12px;
  }
}

.evidence-list {
  display: flex;
  gap: 12px;

  .evidence-item {
    .evidence-placeholder {
      width: 80px;
      height: 80px;
      background: #f5f7fa;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #909399;
      font-size: 28px;
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
