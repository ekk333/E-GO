<template>
  <div class="group-buying-list-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="活动状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="待开始" :value="1" />
            <el-option label="进行中" :value="2" />
            <el-option label="已结束" :value="3" />
            <el-option label="已取消" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="活动时间">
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
      <el-table :data="activityList" border stripe v-loading="loading">
        <el-table-column prop="id" label="活动ID" width="100" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-price">
                  <span class="original">¥{{ row.originalPrice }}</span>
                  <span class="group">拼团价: ¥{{ row.groupPrice }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="拼团设置" width="150" align="center">
          <template #default="{ row }">
            <div class="group-setting">
              <div>{{ row.peopleLimit }}人团</div>
              <div class="time-limit">{{ row.timeLimit }}小时时效</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="参与数据" width="180" align="center">
          <template #default="{ row }">
            <div class="participate-data">
              <div>参与人数: {{ row.participateCount }}</div>
              <div>成团数量: {{ row.successCount }}</div>
              <div class="rate">成团率: {{ row.successRate }}%</div>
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
        <el-table-column label="活动时间" width="180">
          <template #default="{ row }">
            <div class="time-range">
              <div>{{ row.startTime }}</div>
              <div>至 {{ row.endTime }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button
              v-if="row.status === 2"
              type="warning"
              link
              size="small"
              @click="handleEnd(row)"
            >
              结束
            </el-button>
            <el-button type="info" link size="small" @click="handleView(row)">查看</el-button>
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

    <el-dialog v-model="editDialogVisible" title="编辑拼团活动" width="600px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="拼团价格">
          <el-input-number v-model="editForm.groupPrice" :min="0.01" :precision="2" />
        </el-form-item>
        <el-form-item label="限购数量">
          <el-input-number v-model="editForm.limitCount" :min="0" :max="99" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="editForm.endTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="活动说明">
          <el-input v-model="editForm.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

interface ActivityItem {
  id: number
  productName: string
  originalPrice: number
  groupPrice: number
  peopleLimit: number
  timeLimit: number
  limitCount: number
  participateCount: number
  successCount: number
  successRate: number
  status: number
  startTime: string
  endTime: string
  remark: string
}

const loading = ref(false)
const activityList = ref<ActivityItem[]>([])
const editDialogVisible = ref(false)
const editForm = reactive({
  id: 0,
  groupPrice: 0,
  limitCount: 0,
  endTime: '',
  remark: ''
})

const filterForm = reactive({
  status: 0,
  productName: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const mockData: ActivityItem[] = [
  {
    id: 1001,
    productName: '新疆阿克苏冰糖心苹果',
    originalPrice: 68.00,
    groupPrice: 52.00,
    peopleLimit: 3,
    timeLimit: 24,
    limitCount: 2,
    participateCount: 156,
    successCount: 48,
    successRate: 30.8,
    status: 2,
    startTime: '2024-01-10 00:00:00',
    endTime: '2024-01-31 23:59:59',
    remark: '新年特惠拼团活动'
  },
  {
    id: 1002,
    productName: '内蒙古风干牛肉干',
    originalPrice: 128.00,
    groupPrice: 98.00,
    peopleLimit: 5,
    timeLimit: 24,
    limitCount: 1,
    participateCount: 89,
    successCount: 15,
    successRate: 16.9,
    status: 2,
    startTime: '2024-01-08 00:00:00',
    endTime: '2024-01-25 23:59:59',
    remark: ''
  },
  {
    id: 1003,
    productName: '云南高原蓝莓',
    originalPrice: 88.00,
    groupPrice: 68.00,
    peopleLimit: 2,
    timeLimit: 12,
    limitCount: 3,
    participateCount: 45,
    successCount: 20,
    successRate: 44.4,
    status: 3,
    startTime: '2024-01-01 00:00:00',
    endTime: '2024-01-15 23:59:59',
    remark: '蓝莓季特惠'
  },
  {
    id: 1004,
    productName: '阳澄湖大闸蟹',
    originalPrice: 388.00,
    groupPrice: 328.00,
    peopleLimit: 4,
    timeLimit: 48,
    limitCount: 1,
    participateCount: 0,
    successCount: 0,
    successRate: 0,
    status: 1,
    startTime: '2024-02-01 00:00:00',
    endTime: '2024-02-15 23:59:59',
    remark: '春节期间特惠'
  }
]

const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    1: 'info',
    2: 'success',
    3: 'warning',
    4: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    1: '待开始',
    2: '进行中',
    3: '已结束',
    4: '已取消'
  }
  return texts[status] || '未知'
}

const fetchActivityList = () => {
  loading.value = true
  setTimeout(() => {
    activityList.value = mockData.filter(item => {
      if (filterForm.status && item.status !== filterForm.status) return false
      if (filterForm.productName && !item.productName.includes(filterForm.productName)) return false
      return true
    })
    pagination.total = activityList.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchActivityList()
}

const handleReset = () => {
  filterForm.status = 0
  filterForm.productName = ''
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {
  fetchActivityList()
}

const handlePageChange = () => {
  fetchActivityList()
}

const handleEdit = (row: ActivityItem) => {
  Object.assign(editForm, {
    id: row.id,
    groupPrice: row.groupPrice,
    limitCount: row.limitCount,
    endTime: row.endTime,
    remark: row.remark
  })
  editDialogVisible.value = true
}

const submitEdit = () => {
  ElMessage.success('保存成功')
  editDialogVisible.value = false
  fetchActivityList()
}

const handleEnd = (row: ActivityItem) => {
  ElMessageBox.confirm('确定要结束该拼团活动吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = 3
    ElMessage.success('活动已结束')
  }).catch(() => {})
}

const handleView = (row: ActivityItem) => {
  ElMessage.info('查看功能开发中')
}

const handleDelete = (row: ActivityItem) => {
  ElMessageBox.confirm('确定要删除该拼团活动吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    activityList.value = activityList.value.filter(item => item.id !== row.id)
    pagination.total--
    ElMessage.success('删除成功')
  }).catch(() => {})
}

onMounted(() => {
  fetchActivityList()
})
</script>

<style scoped lang="scss">
.group-buying-list-container {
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
    width: 60px;
    height: 60px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 24px;
    flex-shrink: 0;
  }

  .product-detail {
    .product-name {
      font-size: 14px;
      color: #303133;
      margin-bottom: 4px;
    }

    .product-price {
      font-size: 12px;

      .original {
        color: #909399;
        text-decoration: line-through;
        margin-right: 8px;
      }

      .group {
        color: #f56c6c;
        font-weight: 600;
      }
    }
  }
}

.group-setting {
  font-size: 14px;
  color: #303133;

  .time-limit {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
}

.participate-data {
  font-size: 13px;
  color: #606266;

  .rate {
    color: #67c23a;
    font-weight: 600;
    margin-top: 4px;
  }
}

.time-range {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
