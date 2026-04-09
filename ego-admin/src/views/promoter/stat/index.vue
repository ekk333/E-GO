<template>
  <div class="promoter-management-container">
    <el-card>
      <div class="section-header">
        <span>推广数据统计</span>
        <el-button type="primary" @click="handleExportStat">导出数据报表</el-button>
      </div>

      <div class="search-bar">
        <el-form :inline="true" :model="statSearchForm">
          <el-form-item label="团长姓名">
            <el-input v-model="statSearchForm.promoterName" placeholder="请输入团长姓名" clearable />
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="statSearchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearchStat">查询</el-button>
            <el-button @click="handleResetStat">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="statList" v-loading="statLoading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="promoterName" label="团长姓名" width="120" />
        <el-table-column prop="personalOrderCount" label="个人推广订单" width="120" />
        <el-table-column prop="personalAmount" label="个人推广金额" width="120" />
        <el-table-column prop="teamOrderCount" label="团队推广订单" width="120" />
        <el-table-column prop="teamAmount" label="团队推广金额" width="120" />
        <el-table-column prop="commissionAmount" label="佣金金额" width="120" />
        <el-table-column prop="statDate" label="统计日期" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewStat(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="statPagination.page"
          v-model:page-size="statPagination.size"
          :total="statPagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleStatSizeChange"
          @current-change="handleStatPageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 推广数据统计相关
const statSearchForm = reactive({
  promoterName: '',
  timeRange: []
})

const statPagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statList = ref([
  {
    id: 1,
    promoterName: '团长1',
    personalOrderCount: 80,
    personalAmount: 8000,
    teamOrderCount: 20,
    teamAmount: 2000,
    commissionAmount: 1000,
    statDate: '2026-03'
  },
  {
    id: 2,
    promoterName: '团长3',
    personalOrderCount: 40,
    personalAmount: 4000,
    teamOrderCount: 10,
    teamAmount: 1000,
    commissionAmount: 500,
    statDate: '2026-03'
  }
])

const statLoading = ref(false)

// 推广数据统计相关方法
const handleSearchStat = () => {
  statLoading.value = true
  setTimeout(() => {
    statLoading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

const handleResetStat = () => {
  statSearchForm.promoterName = ''
  statSearchForm.timeRange = []
  handleSearchStat()
}

const handleStatSizeChange = () => {
  handleSearchStat()
}

const handleStatPageChange = () => {
  handleSearchStat()
}

const handleExportStat = () => {
  ElMessage.success('数据报表导出成功')
}

const handleViewStat = (row: any) => {
  ElMessage.info('查看统计详情')
}

onMounted(() => {
  handleSearchStat()
})
</script>

<style lang="scss" scoped>
.promoter-management-container {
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