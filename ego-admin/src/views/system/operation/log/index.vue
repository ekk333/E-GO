<template>
  <div class="system-log-container">
    <el-card>
      <div class="section-header">
        <span>日志管理</span>
        <el-button type="danger" @click="handleCleanLog">清理日志</el-button>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="日志类型">
            <el-select v-model="searchForm.logType" placeholder="请选择日志类型">
              <el-option label="全部" :value="''" />
              <el-option label="系统日志" :value="'system'" />
              <el-option label="错误日志" :value="'error'" />
              <el-option label="登录日志" :value="'login'" />
              <el-option label="团长推广日志" :value="'promoter'" />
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
          <el-table-column prop="logType" label="日志类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getLogTypeTag(row.logType)">{{ getLogTypeName(row.logType) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="content" label="日志内容" min-width="300" />
          <el-table-column prop="createTime" label="创建时间" width="180" />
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

      <!-- 日志清理策略设置 -->
      <div class="cleanup-section">
        <h3>日志清理策略</h3>
        <el-card class="cleanup-card">
          <el-form :model="cleanupForm" label-width="150px">
            <el-form-item label="自动清理">
              <el-switch v-model="cleanupForm.autoClean" />
            </el-form-item>
            <el-form-item label="清理周期" v-if="cleanupForm.autoClean">
              <el-select v-model="cleanupForm.period" placeholder="请选择清理周期">
                <el-option label="每天" :value="'daily'" />
                <el-option label="每周" :value="'weekly'" />
                <el-option label="每月" :value="'monthly'" />
              </el-select>
            </el-form-item>
            <el-form-item label="保留天数" v-if="cleanupForm.autoClean">
              <el-input-number v-model="cleanupForm.keepDays" :min="1" :max="365" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveCleanupConfig">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </el-card>

    <!-- 清理日志对话框 -->
    <el-dialog v-model="cleanDialogVisible" title="清理日志" width="500px">
      <el-form :model="cleanForm" label-width="120px">
        <el-form-item label="日志类型">
          <el-select v-model="cleanForm.logType" placeholder="请选择日志类型">
            <el-option label="全部" :value="''" />
            <el-option label="系统日志" :value="'system'" />
            <el-option label="错误日志" :value="'error'" />
            <el-option label="登录日志" :value="'login'" />
            <el-option label="团长推广日志" :value="'promoter'" />
          </el-select>
        </el-form-item>
        <el-form-item label="清理时间范围">
          <el-date-picker
            v-model="cleanForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cleanDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="handleConfirmClean">确定清理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  logType: '',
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
    logType: 'system',
    content: '系统启动成功',
    createTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    logType: 'error',
    content: '数据库连接超时',
    createTime: '2026-03-30 09:30:00'
  },
  {
    id: 3,
    logType: 'login',
    content: '用户 admin 登录成功',
    createTime: '2026-03-30 09:00:00'
  },
  {
    id: 4,
    logType: 'promoter',
    content: '团长 ID:123 推广商品成功',
    createTime: '2026-03-30 08:30:00'
  },
  {
    id: 5,
    logType: 'system',
    content: '定时任务执行完成',
    createTime: '2026-03-29 23:59:59'
  }
])

// 清理策略表单
const cleanupForm = reactive({
  autoClean: true,
  period: 'weekly',
  keepDays: 30
})

// 清理日志对话框
const cleanDialogVisible = ref(false)
const cleanForm = reactive({
  logType: '',
  dateRange: [] as Date[]
})

// 获取日志类型名称
const getLogTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    system: '系统日志',
    error: '错误日志',
    login: '登录日志',
    promoter: '团长推广日志'
  }
  return typeMap[type] || type
}

// 获取日志类型标签
const getLogTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    system: 'info',
    error: 'danger',
    login: 'success',
    promoter: 'warning'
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
  searchForm.logType = ''
  searchForm.dateRange = []
  handleSearch()
}

// 处理清理日志
const handleCleanLog = () => {
  cleanDialogVisible.value = true
}

// 处理确认清理
const handleConfirmClean = async () => {
  try {
    await ElMessageBox.confirm('确定要清理选定的日志吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    // 这里应该调用后端接口清理日志
    ElMessage.success('日志清理成功')
    cleanDialogVisible.value = false
  } catch (error) {
    // 取消清理
  }
}

// 处理保存清理配置
const handleSaveCleanupConfig = () => {
  // 这里应该调用后端接口保存清理配置
  ElMessage.success('清理配置保存成功')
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
.system-log-container {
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

  .cleanup-section {
    margin-top: 30px;

    h3 {
      margin: 0 0 15px 0;
      font-size: 16px;
      font-weight: 500;
    }

    .cleanup-card {
      margin-top: 10px;
    }
  }
}
</style>