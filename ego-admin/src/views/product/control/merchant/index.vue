<template>
  <div class="product-control-container">
    <el-card>
      <div class="section-header">
        <span>违规商家</span>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="merchantSearchForm">
          <el-form-item label="商家名称">
            <el-input v-model="merchantSearchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="违规次数">
            <el-select v-model="merchantSearchForm.violationCount" placeholder="请选择违规次数" clearable>
              <el-option label="1-3次" :value="1" />
              <el-option label="4-10次" :value="2" />
              <el-option label="10次以上" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearchMerchant">查询</el-button>
            <el-button @click="handleResetMerchant">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="merchantList" v-loading="merchantLoading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="violationCount" label="违规次数" width="100" />
        <el-table-column prop="lastViolationTime" label="最近违规时间" width="180" />
        <el-table-column prop="status" label="商家状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '正常' : '封禁' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewMerchant(row)">查看</el-button>
            <el-button link type="danger" @click="handleBanMerchant(row)" v-if="row.status === 1">封禁</el-button>
            <el-button link type="success" @click="handleUnbanMerchant(row)" v-if="row.status === 0">解封</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="merchantPagination.page"
          v-model:page-size="merchantPagination.size"
          :total="merchantPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleMerchantSizeChange"
          @current-change="handleMerchantPageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 违规商家相关
const merchantSearchForm = reactive({
  merchantName: '',
  violationCount: null
})

const merchantPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const merchantList = ref([
  {
    id: 1,
    merchantName: '测试商家1',
    violationCount: 3,
    lastViolationTime: '2026-03-30 10:00:00',
    status: 1
  },
  {
    id: 2,
    merchantName: '测试商家2',
    violationCount: 5,
    lastViolationTime: '2026-03-29 16:00:00',
    status: 0
  }
])

const merchantLoading = ref(false)

// 违规商家相关方法
const handleSearchMerchant = () => {
  merchantLoading.value = true
  setTimeout(() => {
    merchantLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetMerchant = () => {
  merchantSearchForm.merchantName = ''
  merchantSearchForm.violationCount = null
  handleSearchMerchant()
}

const handleMerchantSizeChange = () => {
  handleSearchMerchant()
}

const handleMerchantPageChange = () => {
  handleSearchMerchant()
}

const handleViewMerchant = (row: any) => {
  ElMessage.info('查看商家详情')
}

const handleBanMerchant = (row: any) => {
  ElMessageBox.confirm('确定要封禁该商家吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('商家已封禁')
  })
}

const handleUnbanMerchant = (row: any) => {
  ElMessageBox.confirm('确定要解封该商家吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('商家已解封')
  })
}

onMounted(() => {
  handleSearchMerchant()
})
</script>

<style lang="scss" scoped>
.product-control-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>