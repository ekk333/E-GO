<template>
  <div class="coupon-distribute-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="优惠券名称">
          <el-input v-model="filterForm.name" placeholder="请输入优惠券名称" clearable />
        </el-form-item>
        <el-form-item label="发放方式">
          <el-select v-model="filterForm.distributeType" placeholder="全部" clearable style="width: 140px">
            <el-option label="全部" :value="0" />
            <el-option label="手动发放" :value="1" />
            <el-option label="新人券" :value="2" />
            <el-option label="满赠券" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="couponList" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="优惠券名称" min-width="150" />
        <el-table-column label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'warning' : 'success'" size="small">
              {{ row.type === 1 ? '满减券' : '无门槛' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="面额" width="100" align="center">
          <template #default="{ row }">
            <span class="denomination">¥{{ row.denomination }}</span>
          </template>
        </el-table-column>
        <el-table-column label="使用门槛" width="120" align="center">
          <template #default="{ row }">
            {{ row.threshold > 0 ? `满${row.threshold}元` : '无门槛' }}
          </template>
        </el-table-column>
        <el-table-column label="发放方式" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.distributeType === 1" type="primary" size="small">手动</el-tag>
            <el-tag v-else-if="row.distributeType === 2" type="success" size="small">新人券</el-tag>
            <el-tag v-else type="warning" size="small">满赠</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="发放/领取" width="120" align="center">
          <template #default="{ row }">
            <span class="count-text">{{ row.claimedCount }}/{{ row.totalCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="使用率" width="120" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.usedCount > 0 ? Math.round((row.usedCount / row.claimedCount) * 100) : 0"
              :stroke-width="8"
              :show-text="false"
            />
            <span class="percentage">{{ row.claimedCount > 0 ? Math.round((row.usedCount / row.claimedCount) * 100) : 0 }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" @change="handleToggle(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleDistribute(row)">发放</el-button>
            <el-button type="success" link size="small" @click="handleAutoIssue(row)" v-if="row.distributeType === 1">
              自动发放
            </el-button>
            <el-button type="info" link size="small" @click="handleViewStatistics(row)">统计</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="distributeDialogVisible" title="发放优惠券" width="500px">
      <el-form :model="distributeForm" label-width="100px">
        <el-form-item label="优惠券">
          <span>{{ distributeForm.name }}</span>
        </el-form-item>
        <el-form-item label="发放数量">
          <el-input-number v-model="distributeForm.count" :min="1" :max="100" />
        </el-form-item>
        <el-form-item label="发放方式">
          <el-radio-group v-model="distributeForm.method">
            <el-radio :value="1">指定用户</el-radio>
            <el-radio :value="2">用户ID</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="选择用户" v-if="distributeForm.method === 1">
          <el-select v-model="distributeForm.userIds" multiple placeholder="请选择用户" style="width: 300px">
            <el-option v-for="user in userList" :key="user.id" :label="user.nickname" :value="user.id">
              <span>{{ user.nickname }}</span>
              <span style="margin-left: 8px; color: #909399">{{ user.phone }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="用户ID" v-if="distributeForm.method === 2">
          <el-input v-model="distributeForm.userIdStr" type="textarea" :rows="3" placeholder="多个用户ID用逗号分隔" style="width: 300px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="distributeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDistribute">确认发放</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="autoIssueDialogVisible" title="设置自动发放" width="500px">
      <el-form :model="autoIssueForm" label-width="100px">
        <el-form-item label="优惠券">
          <span>{{ autoIssueForm.name }}</span>
        </el-form-item>
        <el-form-item label="自动发放类型">
          <el-radio-group v-model="autoIssueForm.autoType">
            <el-radio :value="1">新人券</el-radio>
            <el-radio :value="2">满赠券</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="触发条件" v-if="autoIssueForm.autoType === 2">
          <el-input-number v-model="autoIssueForm.triggerAmount" :min="1" :precision="2" style="width: 200px" />
          <span class="form-tip">消费满此金额自动发放</span>
        </el-form-item>
        <el-form-item label="发放数量">
          <el-input-number v-model="autoIssueForm.count" :min="1" :max="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="autoIssueDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAutoIssue">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statisticsDialogVisible" title="优惠券统计" width="600px">
      <div class="statistics-content">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="stat-card">
              <div class="stat-value">{{ currentCoupon?.claimedCount || 0 }}</div>
              <div class="stat-label">已领取</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="stat-card">
              <div class="stat-value">{{ currentCoupon?.usedCount || 0 }}</div>
              <div class="stat-label">已使用</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="stat-card">
              <div class="stat-value">{{ currentCoupon?.totalCount - (currentCoupon?.claimedCount || 0) }}</div>
              <div class="stat-label">剩余</div>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top: 20px">
          <el-col :span="12">
            <div class="stat-card">
              <div class="stat-value">
                {{ currentCoupon?.claimedCount ? Math.round((currentCoupon.usedCount / currentCoupon.claimedCount) * 100) : 0 }}%
              </div>
              <div class="stat-label">核销率</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="stat-card">
              <div class="stat-value">¥{{ (currentCoupon?.denomination || 0) * (currentCoupon?.usedCount || 0) }}</div>
              <div class="stat-label">优惠总额</div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface CouponItem {
  id: number
  name: string
  type: number
  denomination: number
  threshold: number
  distributeType: number
  totalCount: number
  claimedCount: number
  usedCount: number
  isActive: number
}

const loading = ref(false)
const couponList = ref<CouponItem[]>([])
const distributeDialogVisible = ref(false)
const autoIssueDialogVisible = ref(false)
const statisticsDialogVisible = ref(false)
const currentCoupon = ref<CouponItem | null>(null)

const filterForm = reactive({
  name: '',
  distributeType: 0
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const distributeForm = reactive({
  name: '',
  count: 1,
  method: 1,
  userIds: [] as number[],
  userIdStr: ''
})

const autoIssueForm = reactive({
  name: '',
  autoType: 1,
  triggerAmount: 100,
  count: 1
})

const userList = ref([
  { id: 1, nickname: '张三', phone: '138****1234' },
  { id: 2, nickname: '李四', phone: '139****5678' },
  { id: 3, nickname: '王五', phone: '137****9012' },
  { id: 4, nickname: '赵六', phone: '136****3456' }
])

const mockData: CouponItem[] = [
  { id: 1, name: '新人专享券', type: 2, denomination: 10, threshold: 0, distributeType: 2, totalCount: 1000, claimedCount: 856, usedCount: 423, isActive: 1 },
  { id: 2, name: '满100减20券', type: 1, denomination: 20, threshold: 100, distributeType: 1, totalCount: 500, claimedCount: 320, usedCount: 128, isActive: 1 },
  { id: 3, name: '满200减50券', type: 1, denomination: 50, threshold: 200, distributeType: 3, totalCount: 300, claimedCount: 180, usedCount: 65, isActive: 1 },
  { id: 4, name: '无门槛5元券', type: 2, denomination: 5, threshold: 0, distributeType: 1, totalCount: 2000, claimedCount: 1200, usedCount: 890, isActive: 0 },
  { id: 5, name: '满50减10券', type: 1, denomination: 10, threshold: 50, distributeType: 1, totalCount: 800, claimedCount: 0, usedCount: 0, isActive: 1 }
]

const fetchCouponList = () => {
  loading.value = true
  setTimeout(() => {
    couponList.value = mockData.filter(item => {
      if (filterForm.name && !item.name.includes(filterForm.name)) return false
      if (filterForm.distributeType && item.distributeType !== filterForm.distributeType) return false
      return true
    })
    pagination.total = couponList.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchCouponList()
}

const handleReset = () => {
  filterForm.name = ''
  filterForm.distributeType = 0
  handleSearch()
}

const handleSizeChange = () => {
  fetchCouponList()
}

const handlePageChange = () => {
  fetchCouponList()
}

const handleToggle = (row: CouponItem) => {
  const action = row.isActive === 1 ? '启用' : '停用'
  ElMessage.success(`${action}成功`)
}

const handleDistribute = (row: CouponItem) => {
  Object.assign(distributeForm, {
    name: row.name,
    count: 1,
    method: 1,
    userIds: [],
    userIdStr: ''
  })
  distributeDialogVisible.value = true
}

const submitDistribute = () => {
  ElMessage.success('发放成功')
  distributeDialogVisible.value = false
}

const handleAutoIssue = (row: CouponItem) => {
  Object.assign(autoIssueForm, {
    name: row.name,
    autoType: 1,
    triggerAmount: 100,
    count: 1
  })
  autoIssueDialogVisible.value = true
}

const submitAutoIssue = () => {
  ElMessage.success('设置成功')
  autoIssueDialogVisible.value = false
}

const handleViewStatistics = (row: CouponItem) => {
  currentCoupon.value = row
  statisticsDialogVisible.value = true
}

const handleDelete = (row: CouponItem) => {
  ElMessageBox.confirm('确定要删除该优惠券吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    couponList.value = couponList.value.filter(item => item.id !== row.id)
    pagination.total--
    ElMessage.success('删除成功')
  }).catch(() => {})
}

onMounted(() => {
  fetchCouponList()
})
</script>

<style scoped lang="scss">
.coupon-distribute-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.denomination {
  font-size: 14px;
  font-weight: 600;
  color: #f56c6c;
}

.count-text {
  font-size: 13px;
  color: #606266;
}

.percentage {
  font-size: 12px;
  color: #67c23a;
  margin-top: 4px;
  display: block;
  text-align: center;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

.statistics-content {
  padding: 10px 0;

  .stat-card {
    background: #f5f7fa;
    border-radius: 8px;
    padding: 20px;
    text-align: center;

    .stat-value {
      font-size: 28px;
      font-weight: 600;
      color: #303133;
    }

    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-top: 8px;
    }
  }
}
</style>
