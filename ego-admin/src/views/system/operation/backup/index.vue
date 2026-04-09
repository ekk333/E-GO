<template>
  <div class="system-backup-container">
    <el-card>
      <div class="section-header">
        <span>系统备份</span>
        <el-button type="primary" @click="handleManualBackup">手动备份</el-button>
      </div>

      <!-- 备份配置 -->
      <div class="backup-config">
        <h3>备份配置</h3>
        <el-card class="config-card">
          <el-form :model="backupForm" label-width="150px">
            <el-form-item label="自动备份">
              <el-switch v-model="backupForm.autoBackup" />
            </el-form-item>
            <el-form-item label="备份周期" v-if="backupForm.autoBackup">
              <el-select v-model="backupForm.period" placeholder="请选择备份周期">
                <el-option label="每日" :value="'daily'" />
                <el-option label="每周" :value="'weekly'" />
                <el-option label="每月" :value="'monthly'" />
              </el-select>
            </el-form-item>
            <el-form-item label="备份时间" v-if="backupForm.autoBackup">
              <el-time-picker v-model="backupForm.backupTime" placeholder="请选择备份时间" style="width: 100%" />
            </el-form-item>
            <el-form-item label="备份类型">
              <el-checkbox-group v-model="backupForm.backupType">
                <el-checkbox label="database">数据库备份</el-checkbox>
                <el-checkbox label="file">文件备份</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveBackupConfig">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <!-- 备份记录 -->
      <div class="backup-record">
        <h3>备份记录</h3>
        <div class="record-list">
          <el-table :data="backupList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="backupType" label="备份类型" width="120">
              <template #default="{ row }">
                <el-tag :type="row.backupType === 'database' ? 'primary' : 'success'">{{ row.backupType === 'database' ? '数据库备份' : '文件备份' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="backupTime" label="备份时间" width="180" />
            <el-table-column prop="backupSize" label="备份大小" width="120" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'success' ? 'success' : 'danger'">{{ row.status === 'success' ? '成功' : '失败' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleDownloadBackup(row)">下载</el-button>
                <el-button link type="danger" @click="handleDeleteBackup(row)">删除</el-button>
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
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 备份配置表单
const backupForm = reactive({
  autoBackup: true,
  period: 'daily',
  backupTime: new Date('2026-01-01 02:00:00'),
  backupType: ['database', 'file']
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 备份记录列表
const backupList = ref([
  {
    id: 1,
    backupType: 'database',
    backupTime: '2026-03-30 02:00:00',
    backupSize: '1024MB',
    status: 'success'
  },
  {
    id: 2,
    backupType: 'file',
    backupTime: '2026-03-30 02:00:00',
    backupSize: '2048MB',
    status: 'success'
  },
  {
    id: 3,
    backupType: 'database',
    backupTime: '2026-03-29 02:00:00',
    backupSize: '1020MB',
    status: 'success'
  },
  {
    id: 4,
    backupType: 'file',
    backupTime: '2026-03-29 02:00:00',
    backupSize: '2045MB',
    status: 'success'
  },
  {
    id: 5,
    backupType: 'database',
    backupTime: '2026-03-28 02:00:00',
    backupSize: '1018MB',
    status: 'success'
  }
])

// 处理手动备份
const handleManualBackup = async () => {
  try {
    await ElMessageBox.confirm('确定要执行手动备份吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
    // 这里应该调用后端接口执行手动备份
    ElMessage.success('备份任务已启动，请稍后查看备份记录')
  } catch (error) {
    // 取消备份
  }
}

// 处理保存备份配置
const handleSaveBackupConfig = () => {
  // 这里应该调用后端接口保存备份配置
  ElMessage.success('备份配置保存成功')
}

// 处理下载备份
const handleDownloadBackup = (row: any) => {
  // 这里应该调用后端接口下载备份文件
  ElMessage.success('备份文件下载中')
}

// 处理删除备份
const handleDeleteBackup = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该备份吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    // 这里应该调用后端接口删除备份
    backupList.value = backupList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  } catch (error) {
    // 取消删除
  }
}

// 处理分页
const handleSizeChange = () => {
  // 这里应该调用后端接口查询备份记录
}

const handlePageChange = () => {
  // 这里应该调用后端接口查询备份记录
}
</script>

<style lang="scss" scoped>
.system-backup-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .backup-config,
  .backup-record {
    margin-bottom: 30px;

    h3 {
      margin: 0 0 15px 0;
      font-size: 16px;
      font-weight: 500;
    }
  }

  .config-card {
    margin-bottom: 20px;
  }

  .record-list {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>