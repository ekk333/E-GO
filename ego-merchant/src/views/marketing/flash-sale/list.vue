<template>
  <div class="flash-sale-list-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="活动状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" :value="0" />
            <el-option label="未开始" :value="1" />
            <el-option label="进行中" :value="2" />
            <el-option label="已结束" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="活动日期">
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
                  <span class="flash">秒杀价: ¥{{ row.flashPrice }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="秒杀信息" width="180" align="center">
          <template #default="{ row }">
            <div class="flash-info">
              <div>{{ row.timeSlot }}</div>
              <div class="stock-info">
                库存: {{ row.flashStock - row.soldCount }}/{{ row.flashStock }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="销售数据" width="150" align="center">
          <template #default="{ row }">
            <div class="sale-data">
              <div>已售: {{ row.soldCount }}</div>
              <div class="progress">
                <el-progress
                  :percentage="Math.round((row.soldCount / row.flashStock) * 100)"
                  :stroke-width="6"
                  :show-text="false"
                />
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="下单会员" width="100" align="center">
          <template #default="{ row }">
            <span class="member-count">{{ row.orderCount }} 人</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.isActive"
              :active-value="1"
              :inactive-value="0"
              @change="handleToggleStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="活动时间" width="180">
          <template #default="{ row }">
            <div class="time-range">
              <div>{{ row.activityDate }}</div>
              <div>{{ row.timeSlot }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="info" link size="small" @click="handleViewOrders(row)">秒杀订单</el-button>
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

    <el-dialog v-model="editDialogVisible" title="编辑秒杀活动" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="秒杀价格">
          <el-input-number v-model="editForm.flashPrice" :min="0.01" :precision="2" />
        </el-form-item>
        <el-form-item label="秒杀库存">
          <el-input-number v-model="editForm.flashStock" :min="1" :max="9999" />
        </el-form-item>
        <el-form-item label="限购数量">
          <el-input-number v-model="editForm.limitCount" :min="0" :max="99" />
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
  flashPrice: number
  flashStock: number
  soldCount: number
  limitCount: number
  orderCount: number
  timeSlot: string
  activityDate: string
  isActive: number
  status: number
  remark: string
}

const loading = ref(false)
const activityList = ref<ActivityItem[]>([])
const editDialogVisible = ref(false)
const editForm = reactive({
  id: 0,
  flashPrice: 0,
  flashStock: 0,
  limitCount: 0,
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
    flashPrice: 38.00,
    flashStock: 100,
    soldCount: 76,
    limitCount: 2,
    orderCount: 52,
    timeSlot: '10:00 - 12:00',
    activityDate: '2024-01-20',
    isActive: 1,
    status: 2,
    remark: '新年特惠秒杀'
  },
  {
    id: 1002,
    productName: '内蒙古风干牛肉干',
    originalPrice: 128.00,
    flashPrice: 68.00,
    flashStock: 50,
    soldCount: 50,
    limitCount: 1,
    orderCount: 45,
    timeSlot: '14:00 - 16:00',
    activityDate: '2024-01-19',
    isActive: 0,
    status: 3,
    remark: ''
  },
  {
    id: 1003,
    productName: '云南高原蓝莓',
    originalPrice: 88.00,
    flashPrice: 48.00,
    flashStock: 30,
    soldCount: 12,
    limitCount: 2,
    orderCount: 10,
    timeSlot: '20:00 - 22:00',
    activityDate: '2024-01-21',
    isActive: 1,
    status: 1,
    remark: '蓝莓季特惠'
  },
  {
    id: 1004,
    productName: '东北五常大米',
    originalPrice: 88.00,
    flashPrice: 45.00,
    flashStock: 80,
    soldCount: 0,
    limitCount: 1,
    orderCount: 0,
    timeSlot: '10:00 - 12:00',
    activityDate: '2024-01-22',
    isActive: 0,
    status: 1,
    remark: ''
  }
]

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

const handleToggleStatus = (row: ActivityItem) => {
  const action = row.isActive === 1 ? '开启' : '关闭'
  ElMessage.success(`${action}秒杀活动成功`)
}

const handleEdit = (row: ActivityItem) => {
  Object.assign(editForm, {
    id: row.id,
    flashPrice: row.flashPrice,
    flashStock: row.flashStock,
    limitCount: row.limitCount,
    remark: row.remark
  })
  editDialogVisible.value = true
}

const submitEdit = () => {
  ElMessage.success('保存成功')
  editDialogVisible.value = false
  fetchActivityList()
}

const handleViewOrders = (row: ActivityItem) => {
  ElMessage.info('查看秒杀订单功能开发中')
}

const handleDelete = (row: ActivityItem) => {
  ElMessageBox.confirm('确定要删除该秒杀活动吗？', '警告', {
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
.flash-sale-list-container {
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

      .flash {
        color: #f56c6c;
        font-weight: 600;
      }
    }
  }
}

.flash-info {
  font-size: 14px;
  color: #303133;

  .stock-info {
    font-size: 12px;
    color: #67c23a;
    margin-top: 4px;
  }
}

.sale-data {
  font-size: 13px;
  color: #606266;

  .progress {
    margin-top: 6px;
  }
}

.member-count {
  color: #409eff;
  font-weight: 600;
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
