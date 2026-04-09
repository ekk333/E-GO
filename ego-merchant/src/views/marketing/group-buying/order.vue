<template>
  <div class="group-buying-order-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="待付款" :value="1" />
            <el-option label="待成团" :value="2" />
            <el-option label="已成团" :value="3" />
            <el-option label="拼团失败" :value="4" />
            <el-option label="已退款" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="团长">
          <el-input v-model="filterForm.leaderName" placeholder="团长昵称" clearable />
        </el-form-item>
        <el-form-item label="开团时间">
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
      <el-table :data="orderList" border stripe v-loading="loading" @expand-change="handleExpand">
        <el-table-column type="expand" width="50">
          <template #default="{ row }">
            <div class="expand-content" v-if="expandedRows.includes(row.id)">
              <div class="group-members">
                <div class="member-title">拼团成员 ({{ row.currentPeople }}/{{ row.peopleLimit }})</div>
                <el-table :data="row.members" size="small">
                  <el-table-column prop="nickname" label="昵称" />
                  <el-table-column prop="phone" label="手机号" />
                  <el-table-column prop="isLeader" label="身份" width="80">
                    <template #default="{ row: member }">
                      <el-tag v-if="member.isLeader" type="warning" size="small">团长</el-tag>
                      <span v-else>成员</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="status" label="状态" width="80">
                    <template #default="{ row: member }">
                      <el-tag :type="getMemberStatusType(member.status)" size="small">
                        {{ getMemberStatusText(member.status) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="joinTime" label="参团时间" />
                </el-table>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-spec">{{ row.specName }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="拼团信息" width="150" align="center">
          <template #default="{ row }">
            <div class="group-info">
              <div>团长: {{ row.leaderName }}</div>
              <div class="people-count">
                <el-icon><User /></el-icon>
                {{ row.currentPeople }}/{{ row.peopleLimit }}人
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单金额" width="120" align="center">
          <template #default="{ row }">
            <div class="order-amount">
              <div class="group-price">¥{{ row.groupPrice }}</div>
              <div class="original-price">¥{{ row.originalPrice }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="下单时间" width="160" />
        <el-table-column label="剩余时间" width="120" align="center">
          <template #default="{ row }">
            <div v-if="row.status === 2" class="remain-time">
              <el-countdown :value="row.expireTime" format="HH:mm:ss" />
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewOrder(row)">查看</el-button>
            <el-button
              v-if="row.status === 4"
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture, User } from '@element-plus/icons-vue'

interface Member {
  nickname: string
  phone: string
  isLeader: boolean
  status: number
  joinTime: string
}

interface OrderItem {
  id: number
  orderNo: string
  productName: string
  specName: string
  leaderName: string
  peopleLimit: number
  currentPeople: number
  groupPrice: number
  originalPrice: number
  status: number
  createTime: string
  expireTime: number
  members: Member[]
}

const loading = ref(false)
const orderList = ref<OrderItem[]>([])
const expandedRows = ref<number[]>([])

const filterForm = reactive({
  status: 0,
  productName: '',
  leaderName: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const mockMembers1: Member[] = [
  { nickname: '张三', phone: '138****1234', isLeader: true, status: 3, joinTime: '2024-01-15 10:00:00' },
  { nickname: '李四', phone: '139****5678', isLeader: false, status: 3, joinTime: '2024-01-15 10:30:00' },
  { nickname: '王五', phone: '137****9012', isLeader: false, status: 1, joinTime: '2024-01-15 11:00:00' }
]

const mockMembers2: Member[] = [
  { nickname: '赵六', phone: '136****3456', isLeader: true, status: 3, joinTime: '2024-01-14 09:00:00' },
  { nickname: '钱七', phone: '135****7890', isLeader: false, status: 4, joinTime: '2024-01-14 09:30:00' }
]

const mockData: OrderItem[] = [
  {
    id: 1,
    orderNo: 'PT202401150001',
    productName: '新疆阿克苏冰糖心苹果',
    specName: '10斤装 大果',
    leaderName: '张三',
    peopleLimit: 3,
    currentPeople: 3,
    groupPrice: 52.00,
    originalPrice: 68.00,
    status: 3,
    createTime: '2024-01-15 10:00:00',
    expireTime: Date.now() + 86400000,
    members: mockMembers1
  },
  {
    id: 2,
    orderNo: 'PT202401140002',
    productName: '内蒙古风干牛肉干',
    specName: '500g/袋',
    leaderName: '赵六',
    peopleLimit: 5,
    currentPeople: 2,
    groupPrice: 98.00,
    originalPrice: 128.00,
    status: 2,
    createTime: '2024-01-14 09:00:00',
    expireTime: Date.now() + 43200000,
    members: mockMembers2
  },
  {
    id: 3,
    orderNo: 'PT202401130003',
    productName: '云南高原蓝莓',
    specName: '125g*4盒',
    leaderName: '孙八',
    peopleLimit: 2,
    currentPeople: 2,
    groupPrice: 68.00,
    originalPrice: 88.00,
    status: 4,
    createTime: '2024-01-13 15:00:00',
    expireTime: 0,
    members: []
  },
  {
    id: 4,
    orderNo: 'PT202401150004',
    productName: '阳澄湖大闸蟹',
    specName: '公4两母3两 4对',
    leaderName: '周九',
    peopleLimit: 4,
    currentPeople: 1,
    groupPrice: 328.00,
    originalPrice: 388.00,
    status: 2,
    createTime: '2024-01-15 14:00:00',
    expireTime: Date.now() + 72000000,
    members: []
  }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    1: 'warning',
    2: 'primary',
    3: 'success',
    4: 'danger',
    5: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    1: '待付款',
    2: '待成团',
    3: '已成团',
    4: '拼团失败',
    5: '已退款'
  }
  return texts[status] || '未知'
}

const getMemberStatusType = (status: number) => {
  const types: Record<number, string> = {
    1: 'warning',
    3: 'success',
    4: 'info'
  }
  return types[status] || 'info'
}

const getMemberStatusText = (status: number) => {
  const texts: Record<number, string> = {
    1: '待付款',
    3: '已付款',
    4: '已退款'
  }
  return texts[status] || '未知'
}

const handleExpand = (row: OrderItem) => {
  const idx = expandedRows.value.indexOf(row.id)
  if (idx > -1) {
    expandedRows.value.splice(idx, 1)
  } else {
    expandedRows.value.push(row.id)
  }
}

const fetchOrderList = () => {
  loading.value = true
  setTimeout(() => {
    orderList.value = mockData.filter(item => {
      if (filterForm.status && item.status !== filterForm.status) return false
      if (filterForm.productName && !item.productName.includes(filterForm.productName)) return false
      if (filterForm.leaderName && !item.leaderName.includes(filterForm.leaderName)) return false
      return true
    })
    pagination.total = orderList.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchOrderList()
}

const handleReset = () => {
  filterForm.status = 0
  filterForm.productName = ''
  filterForm.leaderName = ''
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {
  fetchOrderList()
}

const handlePageChange = () => {
  fetchOrderList()
}

const handleViewOrder = (row: OrderItem) => {
  ElMessage.info('查看订单功能开发中')
}

const handleRefund = (row: OrderItem) => {
  ElMessage.success('退款处理成功')
  row.status = 5
}

onMounted(() => {
  fetchOrderList()
})
</script>

<style scoped lang="scss">
.group-buying-order-container {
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

.group-info {
  font-size: 13px;
  color: #606266;

  .people-count {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 4px;
    color: #409eff;
  }
}

.order-amount {
  .group-price {
    font-size: 14px;
    color: #f56c6c;
    font-weight: 600;
  }

  .original-price {
    font-size: 12px;
    color: #909399;
    text-decoration: line-through;
  }
}

.remain-time {
  font-size: 12px;
}

.expand-content {
  padding: 16px 40px;

  .group-members {
    .member-title {
      font-size: 14px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 12px;
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
