<template>
  <div class="booking-container">
    <div class="header-actions">
      <el-radio-group v-model="statusFilter" size="large">
        <el-radio-button label="all">全部</el-radio-button>
        <el-radio-button label="pending">待确认</el-radio-button>
        <el-radio-button label="confirmed">已确认</el-radio-button>
        <el-radio-button label="completed">已完成</el-radio-button>
        <el-radio-button label="cancelled">已取消</el-radio-button>
      </el-radio-group>
    </div>

    <el-table :data="filteredBookings" v-loading="loading" stripe>
      <el-table-column prop="bookingId" label="预约单号" width="180" />
      <el-table-column prop="serviceName" label="服务项目" min-width="150" />
      <el-table-column prop="userName" label="联系人" width="100" />
      <el-table-column prop="userPhone" label="联系电话" width="120">
        <template #default="{ row }">
          <span class="phone-link" @click="callUser(row.userPhone)">{{ row.userPhone }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="appointmentTime" label="预约时间" width="160" />
      <el-table-column prop="address" label="服务地址" min-width="200" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="viewDetail(row)">查看</el-button>
          <el-button link type="success" size="small" v-if="row.status === 'pending'" @click="confirmBooking(row)">确认</el-button>
          <el-button link type="warning" size="small" v-if="row.status === 'confirmed'" @click="completeBooking(row)">完成</el-button>
          <el-button link type="danger" size="small" v-if="['pending', 'confirmed'].includes(row.status)" @click="cancelBooking(row)">取消</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Booking {
  bookingId: string
  serviceId: number
  serviceName: string
  merchantId: number
  merchantName: string
  merchantPhone: string
  appointmentTime: string
  userName: string
  userPhone: string
  address: string
  remark: string
  price: number
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  createTime: string
}

const router = useRouter()

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statusFilter = ref('all')
const bookings = ref<Booking[]>([])

const statusMap = {
  pending: { text: '待确认', type: 'warning' },
  confirmed: { text: '已确认', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'info' }
}

const filteredBookings = computed(() => {
  if (statusFilter.value === 'all') return bookings.value
  return bookings.value.filter(b => b.status === statusFilter.value)
})

const getStatusText = (status: string) => statusMap[status as keyof typeof statusMap]?.text || status
const getStatusType = (status: string) => statusMap[status as keyof typeof statusMap]?.type || 'info'

const loadBookings = () => {
  loading.value = true
  const stored = localStorage.getItem('bookings') || '[]'
  const allBookings = JSON.parse(stored) as Booking[]

  setTimeout(() => {
    bookings.value = allBookings
    total.value = allBookings.length
    loading.value = false
  }, 300)
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadBookings()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadBookings()
}

const viewDetail = (row: Booking) => {
  router.push(`/order/booking/${row.bookingId}`)
}

const confirmBooking = async (row: Booking) => {
  try {
    await ElMessageBox.confirm(`确认接受 ${row.userName} 的${row.serviceName}预约吗？`, '确认预约', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    })

    const stored = localStorage.getItem('bookings') || '[]'
    const allBookings = JSON.parse(stored) as Booking[]
    const index = allBookings.findIndex(b => b.bookingId === row.bookingId)
    if (index !== -1) {
      allBookings[index].status = 'confirmed'
      localStorage.setItem('bookings', JSON.stringify(allBookings))
    }
    loadBookings()
    ElMessage.success('预约已确认')
  } catch {
    // cancelled
  }
}

const completeBooking = async (row: Booking) => {
  try {
    await ElMessageBox.confirm(`确认${row.userName}的${row.serviceName}已完成服务吗？`, '完成预约', {
      confirmButtonText: '确认完成',
      cancelButtonText: '取消',
      type: 'success'
    })

    const stored = localStorage.getItem('bookings') || '[]'
    const allBookings = JSON.parse(stored) as Booking[]
    const index = allBookings.findIndex(b => b.bookingId === row.bookingId)
    if (index !== -1) {
      allBookings[index].status = 'completed'
      localStorage.setItem('bookings', JSON.stringify(allBookings))
    }
    loadBookings()
    ElMessage.success('预约已完成')
  } catch {
    // cancelled
  }
}

const cancelBooking = async (row: Booking) => {
  try {
    await ElMessageBox.confirm(`取消 ${row.userName} 的预约吗？`, '取消预约', {
      confirmButtonText: '确认取消',
      cancelButtonText: '返回',
      type: 'warning'
    })

    const stored = localStorage.getItem('bookings') || '[]'
    const allBookings = JSON.parse(stored) as Booking[]
    const index = allBookings.findIndex(b => b.bookingId === row.bookingId)
    if (index !== -1) {
      allBookings[index].status = 'cancelled'
      localStorage.setItem('bookings', JSON.stringify(allBookings))
    }
    loadBookings()
    ElMessage.success('预约已取消')
  } catch {
    // cancelled
  }
}

const callUser = (phone: string) => {
  window.location.href = `tel:${phone}`
}

onMounted(() => {
  loadBookings()
})
</script>

<style scoped lang="scss">
.booking-container {
  padding: 20px;
}

.header-actions {
  margin-bottom: 20px;
}

.phone-link {
  color: #409eff;
  cursor: pointer;
  &:hover {
    text-decoration: underline;
  }
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>