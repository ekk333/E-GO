<template>
  <div class="system-operation-log-container">
    <el-card>
      <div class="section-header">
        <span>操作日志</span>
        <el-button type="primary" @click="handleExport">导出日志</el-button>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="操作人">
            <el-input v-model="searchForm.operator" placeholder="请输入操作人" />
          </el-form-item>
          <el-form-item label="操作类型">
            <el-select v-model="searchForm.operationType" placeholder="请选择操作类型">
              <el-option label="全部" :value="''" />
              <el-option label="新增" :value="'add'" />
              <el-option label="编辑" :value="'edit'" />
              <el-option label="删除" :value="'delete'" />
              <el-option label="导出" :value="'export'" />
              <el-option label="导入" :value="'import'" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 日志列表 -->
      <div class="data-table">
        <el-table :data="logList" border stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="operator" label="操作人" width="150" />
          <el-table-column prop="operationType" label="操作类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTagType(row.operationType)">{{ getOperationTypeName(row.operationType) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operationContent" label="操作内容" min-width="300" />
          <el-table-column prop="ip" label="操作IP" width="150" />
          <el-table-column prop="operationTime" label="操作时间" width="180" />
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
import { ElMessage } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  operator: '',
  operationType: '',
  dateRange: [] as Date[]
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 日志列表
const logList = ref([
  {
    id: 1,
    operator: 'admin',
    operationType: 'add',
    operationContent: '新增账号：test_user',
    ip: '192.168.1.100',
    operationTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    operator: 'admin',
    operationType: 'edit',
    operationContent: '编辑角色：运营员',
    ip: '192.168.1.100',
    operationTime: '2026-03-30 09:30:00'
  },
  {
    id: 3,
    operator: 'operation',
    operationType: 'export',
    operationContent: '导出商家数据',
    ip: '192.168.1.101',
    operationTime: '2026-03-30 09:00:00'
  },
  {
    id: 4,
    operator: 'finance',
    operationType: 'import',
    operationContent: '导入财务数据',
    ip: '192.168.1.102',
    operationTime: '2026-03-30 08:30:00'
  },
  {
    id: 5,
    operator: 'admin',
    operationType: 'delete',
    operationContent: '删除账号：old_user',
    ip: '192.168.1.100',
    operationTime: '2026-03-29 16:00:00'
  }
])

// 获取操作类型名称
const getOperationTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    add: '新增',
    edit: '编辑',
    delete: '删除',
    export: '导出',
    import: '导入'
  }
  return typeMap[type] || type
}

// 获取标签类型
const getTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    add: 'success',
    edit: 'primary',
    delete: 'danger',
    export: 'warning',
    import: 'info'
  }
  return typeMap[type] || 'default'
}

// 处理搜索
const handleSearch = () => {
  // 这里应该调用后端接口查询日志
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.operator = ''
  searchForm.operationType = ''
  searchForm.dateRange = []
  handleSearch()
}

// 处理导出
const handleExport = () => {
  // 这里应该调用后端接口导出日志
  ElMessage.success('日志导出成功')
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
.system-operation-log-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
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