<template>
  <div class="booking-detail" v-if="booking">
    <el-page-header @back="goBack" :title="'预约详情'" />

    <div class="detail-card">
      <div class="card-header">
        <h3>预约信息</h3>
        <el-tag :type="getStatusType(booking.status)">{{ getStatusText(booking.status) }}</el-tag>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <span class="label">预约单号</span>
          <span class="value">{{ booking.bookingId }}</span>
        </div>
        <div class="info-item">
          <span class="label">预约时间</span>
          <span class="value highlight">{{ booking.appointmentTime }}</span>
        </div>
        <div class="info-item">
          <span class="label">服务项目</span>
          <span class="value">{{ booking.serviceName }}</span>
        </div>
        <div class="info-item">
          <span class="label">服务费用</span>
          <span class="value price">¥{{ booking.price }}</span>
        </div>
      </div>
    </div>

    <div class="detail-card">
      <div class="card-header">
        <h3>客户信息</h3>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <span class="label">联系人</span>
          <span class="value">{{ booking.userName }}</span>
        </div>
        <div class="info-item">
          <span class="label">联系电话</span>
          <span class="value phone" @click="callUser">{{ booking.userPhone }}</span>
        </div>
        <div class="info-item full">
          <span class="label">服务地址</span>
          <span class="value">{{ booking.address }}</span>
        </div>
        <div class="info-item full" v-if="booking.remark">
          <span class="label">备注</span>
          <span class="value">{{ booking.remark }}</span>
        </div>
      </div>
    </div>

    <div class="detail-card">
      <div class="card-header">
        <h3>商家信息</h3>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <span class="label">商家名称</span>
          <span class="value">{{ booking.merchantName }}</span>
        </div>
        <div class="info-item">
          <span class="label">商家电话</span>
          <span class="value phone" @click="callMerchant">{{ booking.merchantPhone }}</span>
        </div>
      </div>
    </div>

    <div class="detail-card">
      <div class="card-header">
        <h3>核销信息</h3>
      </div>

      <div class="verify-section">
        <div class="verify-code">
          <p>核销码</p>
          <div class="code-box">{{ verifyCode }}</div>
          <p class="tip">用户到店出示此核销码，商家扫码核销</p>
        </div>

        <div class="verify-actions" v-if="booking.status === 'confirmed'">
          <el-button type="success" size="large" @click="doVerify">确认核销</el-button>
        </div>

        <div class="verify-result" v-if="booking.status === 'completed'">
          <el-icon color="#67c23a" :size="48"><CircleCheckFilled /></el-icon>
          <p>已核销</p>
        </div>
      </div>
    </div>

    <div class="action-buttons" v-if="['pending', 'confirmed'].includes(booking.status)">
      <el-button v-if="booking.status === 'pending'" type="primary" size="large" @click="confirmBooking">确认预约</el-button>
      <el-button v-if="booking.status === 'confirmed'" type="success" size="large" @click="completeBooking">完成服务</el-button>
      <el-button type="danger" size="large" plain @click="cancelBooking">取消预约</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CircleCheckFilled } from '@element-plus/icons-vue'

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
const route = useRoute()
const booking = ref<Booking | null>(null)
const verifyCode = ref('')

const statusMap: Record<string, { text: string; type: string }> = {
  pending: { text: '待确认', type: 'warning' },
  confirmed: { text: '已确认', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'info' }
}

const getStatusText = (status: string) => statusMap[status]?.text || status
const getStatusType = (status: string) => statusMap[status]?.type || 'info'

const goBack = () => {
  router.back()
}

const loadBooking = () => {
  const bookingId = route.params.id as string
  const stored = localStorage.getItem('bookings') || '[]'
  const allBookings = JSON.parse(stored) as Booking[]
  booking.value = allBookings.find(b => b.bookingId === bookingId) || null

  if (booking.value) {
    verifyCode.value = booking.value.bookingId.slice(-6).toUpperCase()
  }
}

const callUser = () => {
  if (booking.value) {
    window.location.href = `tel:${booking.value.userPhone}`
  }
}

const callMerchant = () => {
  if (booking.value) {
    window.location.href = `tel:${booking.value.merchantPhone}`
  }
}

const confirmBooking = async () => {
  try {
    await ElMessageBox.confirm('确认接受此预约吗？', '确认预约', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'info'
    })

    if (booking.value) {
      const stored = localStorage.getItem('bookings') || '[]'
      const allBookings = JSON.parse(stored) as Booking[]
      const index = allBookings.findIndex(b => b.bookingId === booking.value!.bookingId)
      if (index !== -1) {
        allBookings[index].status = 'confirmed'
        localStorage.setItem('bookings', JSON.stringify(allBookings))
        booking.value.status = 'confirmed'
      }
    }
    ElMessage.success('预约已确认')
  } catch {
    // cancelled
  }
}

const completeBooking = async () => {
  try {
    await ElMessageBox.confirm('确认此服务已完成吗？', '完成服务', {
      confirmButtonText: '确认完成',
      cancelButtonText: '取消',
      type: 'success'
    })

    if (booking.value) {
      const stored = localStorage.getItem('bookings') || '[]'
      const allBookings = JSON.parse(stored) as Booking[]
      const index = allBookings.findIndex(b => b.bookingId === booking.value!.bookingId)
      if (index !== -1) {
        allBookings[index].status = 'completed'
        localStorage.setItem('bookings', JSON.stringify(allBookings))
        booking.value.status = 'completed'
      }
    }
    ElMessage.success('服务已完成')
  } catch {
    // cancelled
  }
}

const cancelBooking = async () => {
  try {
    await ElMessageBox.confirm('确定要取消此预约吗？', '取消预约', {
      confirmButtonText: '确认取消',
      cancelButtonText: '返回',
      type: 'warning'
    })

    if (booking.value) {
      const stored = localStorage.getItem('bookings') || '[]'
      const allBookings = JSON.parse(stored) as Booking[]
      const index = allBookings.findIndex(b => b.bookingId === booking.value!.bookingId)
      if (index !== -1) {
        allBookings[index].status = 'cancelled'
        localStorage.setItem('bookings', JSON.stringify(allBookings))
        booking.value.status = 'cancelled'
      }
    }
    ElMessage.success('预约已取消')
    setTimeout(() => goBack(), 1000)
  } catch {
    // cancelled
  }
}

const doVerify = async () => {
  try {
    await ElMessageBox.confirm('确认核销此预约吗？核销后服务完成。', '核销确认', {
      confirmButtonText: '确认核销',
      cancelButtonText: '取消',
      type: 'success'
    })

    if (booking.value) {
      const stored = localStorage.getItem('bookings') || '[]'
      const allBookings = JSON.parse(stored) as Booking[]
      const index = allBookings.findIndex(b => b.bookingId === booking.value!.bookingId)
      if (index !== -1) {
        allBookings[index].status = 'completed'
        localStorage.setItem('bookings', JSON.stringify(allBookings))
        booking.value.status = 'completed'
      }
    }
    ElMessage.success('核销成功')
  } catch {
    // cancelled
  }
}

onMounted(() => {
  loadBooking()
})
</script>

<style scoped lang="scss">
.booking-detail {
  padding: 20px;
  max-width: 800px;
}

.detail-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-top: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;

  h3 {
    margin: 0;
    font-size: 18px;
    color: #303133;
  }
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  &.full {
    grid-column: 1 / -1;
  }

  .label {
    display: block;
    font-size: 14px;
    color: #909399;
    margin-bottom: 4px;
  }

  .value {
    font-size: 16px;
    color: #303133;

    &.highlight {
      color: #409eff;
      font-weight: 600;
    }

    &.price {
      color: #f56c6c;
      font-weight: 700;
      font-size: 20px;
    }

    &.phone {
      color: #409eff;
      cursor: pointer;
      &:hover {
        text-decoration: underline;
      }
    }
  }
}

.verify-section {
  text-align: center;
  padding: 20px 0;
}

.verify-code {
  p {
    margin: 0 0 12px;
    color: #606266;
    font-size: 14px;
  }

  .code-box {
    display: inline-block;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: 8px;
    padding: 20px 40px;
    background: #f5f7fa;
    border-radius: 8px;
    border: 2px dashed #dcdfe6;
    margin-bottom: 12px;
  }

  .tip {
    font-size: 12px;
    color: #909399;
  }
}

.verify-actions {
  margin-top: 24px;
}

.verify-result {
  margin-top: 24px;
  p {
    margin: 12px 0 0;
    color: #67c23a;
    font-size: 16px;
    font-weight: 600;
  }
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 24px;

  .el-button {
    flex: 1;
  }
}
</style>