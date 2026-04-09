<template>
  <div class="review-list-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="商品名称">
          <el-input v-model="filterForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="评价星级">
          <el-select v-model="filterForm.rating" placeholder="全部" clearable>
            <el-option label="全部" :value="0" />
            <el-option label="1星" :value="1" />
            <el-option label="2星" :value="2" />
            <el-option label="3星" :value="3" />
            <el-option label="4星" :value="4" />
            <el-option label="5星" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable>
            <el-option label="全部" :value="0" />
            <el-option label="显示" :value="1" />
            <el-option label="隐藏" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价日期">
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
      <el-table :data="reviewList" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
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
        <el-table-column label="评价内容" min-width="200">
          <template #default="{ row }">
            <div class="review-content">
              <div class="review-text">{{ row.content }}</div>
              <div class="review-images" v-if="row.images && row.images.length > 0">
                <div
                  v-for="(img, idx) in row.images"
                  :key="idx"
                  class="review-image-placeholder"
                >
                  <el-icon><Picture /></el-icon>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="评分" width="100" align="center">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="评价时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleReply(row)">回复</el-button>
            <el-button
              :type="row.status === 1 ? 'warning' : 'success'"
              link
              size="small"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 1 ? '隐藏' : '显示' }}
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="replyDialogVisible" title="回复评价" width="500px">
      <el-form :model="replyForm" label-width="80px">
        <el-form-item label="评价内容">
          <div class="original-review">{{ currentReview?.content }}</div>
        </el-form-item>
        <el-form-item label="回复内容">
          <el-input
            v-model="replyForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply">提交回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

interface ReviewItem {
  id: number
  productName: string
  spec: string
  content: string
  images: string[]
  rating: number
  userName: string
  status: number
  createTime: string
}

const loading = ref(false)
const reviewList = ref<ReviewItem[]>([])
const replyDialogVisible = ref(false)
const currentReview = ref<ReviewItem | null>(null)

const filterForm = reactive({
  productName: '',
  rating: 0,
  status: 0,
  dateRange: [] as string[]
})

const replyForm = reactive({
  content: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const mockData: ReviewItem[] = [
  {
    id: 1001,
    productName: '新疆阿克苏冰糖心苹果',
    spec: '10斤装 特大果',
    content: '非常好吃的苹果，口感脆甜，包装也很好，没有磕碰。物流很快，下次还会购买！',
    images: [],
    rating: 5,
    userName: '张**',
    status: 1,
    createTime: '2024-01-15 14:32:18'
  },
  {
    id: 1002,
    productName: '内蒙古风干牛肉干',
    spec: '500g/袋 五香味',
    content: '味道不错，就是有点硬，牙口不好的人可能咬不动。',
    images: [],
    rating: 4,
    userName: '李**',
    status: 1,
    createTime: '2024-01-15 10:25:33'
  },
  {
    id: 1003,
    productName: '云南高原蓝莓',
    spec: '125g*4盒 大果',
    content: '蓝莓很新鲜，酸甜可口，但是感觉价格有点贵了。',
    images: [],
    rating: 4,
    userName: '王**',
    status: 2,
    createTime: '2024-01-14 18:45:22'
  },
  {
    id: 1004,
    productName: '阳澄湖大闸蟹礼券',
    spec: '888型 公4两母3两',
    content: '还没兑换，等中秋节再吃，看起来应该不错。',
    images: [],
    rating: 5,
    userName: '赵**',
    status: 1,
    createTime: '2024-01-14 09:12:45'
  },
  {
    id: 1005,
    productName: '东北五常大米',
    spec: '10kg装 有机稻花香',
    content: '米香浓郁，口感软糯，煮出来的饭特别香。全家人都说好吃！',
    images: [],
    rating: 5,
    userName: '陈**',
    status: 1,
    createTime: '2024-01-13 16:28:09'
  }
]

const fetchReviewList = () => {
  loading.value = true
  setTimeout(() => {
    reviewList.value = mockData.filter(item => {
      if (filterForm.productName && !item.productName.includes(filterForm.productName)) {
        return false
      }
      if (filterForm.rating && item.rating !== filterForm.rating) {
        return false
      }
      if (filterForm.status && item.status !== filterForm.status) {
        return false
      }
      return true
    })
    pagination.total = reviewList.value.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.page = 1
  fetchReviewList()
}

const handleReset = () => {
  filterForm.productName = ''
  filterForm.rating = 0
  filterForm.status = 0
  filterForm.dateRange = []
  handleSearch()
}

const handleSizeChange = () => {
  fetchReviewList()
}

const handlePageChange = () => {
  fetchReviewList()
}

const handleReply = (row: ReviewItem) => {
  currentReview.value = row
  replyForm.content = ''
  replyDialogVisible.value = true
}

const submitReply = () => {
  if (!replyForm.content.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }
  ElMessage.success('回复成功')
  replyDialogVisible.value = false
}

const handleToggleStatus = (row: ReviewItem) => {
  const action = row.status === 1 ? '隐藏' : '显示'
  ElMessageBox.confirm(`确定要${action}该评价吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = row.status === 1 ? 2 : 1
    ElMessage.success(`${action}成功`)
  }).catch(() => {})
}

const handleDelete = (row: ReviewItem) => {
  ElMessageBox.confirm('确定要删除该评价吗？删除后不可恢复。', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    reviewList.value = reviewList.value.filter(item => item.id !== row.id)
    pagination.total--
    ElMessage.success('删除成功')
  }).catch(() => {})
}

onMounted(() => {
  fetchReviewList()
})
</script>

<style scoped lang="scss">
.review-list-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  margin-bottom: 0;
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

    .product-spec {
      font-size: 12px;
      color: #909399;
    }
  }
}

.review-content {
  .review-text {
    font-size: 14px;
    color: #606266;
    line-height: 1.6;
    margin-bottom: 8px;
  }

  .review-images {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;

    .review-image-placeholder {
      width: 50px;
      height: 50px;
      background: #f5f7fa;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #909399;
      font-size: 18px;
    }
  }
}

.original-review {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
