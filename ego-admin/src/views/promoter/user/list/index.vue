<template>
  <div class="promoter-user-list-container">
    <el-card>
      <div class="section-header">
        <span>用户列表</span>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="昵称">
            <el-input v-model="searchForm.nickname" placeholder="请输入用户昵称" />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="searchForm.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="是否为团长">
            <el-select v-model="searchForm.isPromoter" placeholder="请选择">
              <el-option label="全部" :value="''" />
              <el-option label="是" :value="1" />
              <el-option label="否" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="用户状态">
            <el-select v-model="searchForm.status" placeholder="请选择">
              <el-option label="全部" :value="''" />
              <el-option label="正常" :value="1" />
              <el-option label="封禁" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 用户列表 -->
      <div class="data-table">
        <el-table :data="userList" border stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="nickname" label="昵称" width="150" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="registerTime" label="注册时间" width="180" />
          <el-table-column prop="consumeAmount" label="消费金额" width="120">
            <template #default="{ row }">
              ¥{{ row.consumeAmount.toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="orderCount" label="订单数量" width="100" />
          <el-table-column prop="isPromoter" label="是否为团长" width="120">
            <template #default="{ row }">
              <el-tag :type="row.isPromoter ? 'success' : 'info'">
                {{ row.isPromoter ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status ? 'success' : 'danger'">
                {{ row.status ? '正常' : '封禁' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleViewBehavior(row)">行为监控</el-button>
              <el-button link :type="row.status ? 'danger' : 'success'" @click="handleToggleStatus(row)">
                {{ row.status ? '封禁' : '解封' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

// 搜索表单
const searchForm = reactive({
  nickname: '',
  phone: '',
  isPromoter: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 用户列表
const userList = ref([
  {
    id: 1,
    nickname: '用户1',
    phone: '13800138001',
    registerTime: '2026-01-01 10:00:00',
    consumeAmount: 1000.50,
    orderCount: 10,
    isPromoter: true,
    status: true
  },
  {
    id: 2,
    nickname: '用户2',
    phone: '13800138002',
    registerTime: '2026-01-02 11:00:00',
    consumeAmount: 2000.75,
    orderCount: 15,
    isPromoter: false,
    status: true
  },
  {
    id: 3,
    nickname: '用户3',
    phone: '13800138003',
    registerTime: '2026-01-03 12:00:00',
    consumeAmount: 500.25,
    orderCount: 5,
    isPromoter: true,
    status: false
  },
  {
    id: 4,
    nickname: '用户4',
    phone: '13800138004',
    registerTime: '2026-01-04 13:00:00',
    consumeAmount: 1500.00,
    orderCount: 12,
    isPromoter: false,
    status: true
  },
  {
    id: 5,
    nickname: '用户5',
    phone: '13800138005',
    registerTime: '2026-01-05 14:00:00',
    consumeAmount: 800.50,
    orderCount: 8,
    isPromoter: true,
    status: true
  }
])

// 处理搜索
const handleSearch = () => {
  // 这里应该调用后端接口查询用户列表
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.nickname = ''
  searchForm.phone = ''
  searchForm.isPromoter = ''
  searchForm.status = ''
  handleSearch()
}

// 处理查看用户行为
const handleViewBehavior = (row: any) => {
  router.push(`/user/behavior?id=${row.id}`)
}

// 处理切换用户状态
const handleToggleStatus = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要${row.status ? '封禁' : '解封'}该用户吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: row.status ? 'warning' : 'success'
      }
    )
    // 这里应该调用后端接口更新用户状态
    row.status = !row.status
    ElMessage.success(`${row.status ? '解封' : '封禁'}成功`)
  } catch (error) {
    // 取消操作
  }
}

// 处理分页
const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}
</script>

<style lang="scss" scoped>
.promoter-user-list-container {
  .section-header {
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .data-table {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>