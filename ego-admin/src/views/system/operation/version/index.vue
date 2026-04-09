<template>
  <div class="system-version-container">
    <el-card>
      <div class="section-header">
        <span>版本管理</span>
        <el-button type="primary" @click="handleAddVersion">新增版本</el-button>
      </div>

      <!-- 版本更新记录 -->
      <div class="version-section">
        <h3>版本更新记录</h3>
        <div class="version-list">
          <el-table :data="versionList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="version" label="版本号" width="150" />
            <el-table-column prop="updateTime" label="更新时间" width="180" />
            <el-table-column prop="updateContent" label="更新内容" min-width="300" />
            <el-table-column prop="operator" label="操作人" width="120" />
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditVersion(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteVersion(row)">删除</el-button>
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

      <!-- 功能开关配置 -->
      <div class="feature-section">
        <h3>功能开关配置</h3>
        <div class="feature-toggle">
          <el-card class="feature-card">
            <div class="feature-header">
              <div class="feature-info">
                <h4>全民团长功能</h4>
                <p>控制商家端和小程序端的全民团长功能</p>
              </div>
              <div class="feature-switches">
                <el-form :inline="true" :model="featureForm">
                  <el-form-item label="商家端">
                    <el-switch v-model="featureForm.merchantEnable" @change="handleFeatureToggle('merchant')" />
                  </el-form-item>
                  <el-form-item label="小程序端">
                    <el-switch v-model="featureForm.miniAppEnable" @change="handleFeatureToggle('miniApp')" />
                  </el-form-item>
                </el-form>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </el-card>

    <!-- 新增/编辑版本对话框 -->
    <el-dialog v-model="versionDialogVisible" :title="versionDialogTitle" width="600px">
      <el-form :model="versionForm" label-width="120px">
        <el-form-item label="版本号" required>
          <el-input v-model="versionForm.version" placeholder="请输入版本号" />
        </el-form-item>
        <el-form-item label="更新时间" required>
          <el-date-picker v-model="versionForm.updateTime" type="datetime" placeholder="请选择更新时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="更新内容" required>
          <el-input v-model="versionForm.updateContent" type="textarea" placeholder="请输入更新内容" rows="4" />
        </el-form-item>
        <el-form-item label="操作人">
          <el-input v-model="versionForm.operator" placeholder="请输入操作人" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="versionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveVersion">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 版本列表
const versionList = ref([
  {
    id: 1,
    version: 'v1.0.0',
    updateTime: '2026-03-30 10:00:00',
    updateContent: '系统初始化，完成基本功能开发',
    operator: 'admin'
  },
  {
    id: 2,
    version: 'v1.0.1',
    updateTime: '2026-03-25 15:30:00',
    updateContent: '修复系统bug，优化用户体验',
    operator: 'admin'
  },
  {
    id: 3,
    version: 'v1.0.2',
    updateTime: '2026-03-20 09:00:00',
    updateContent: '新增全民团长功能',
    operator: 'operation'
  }
])

// 功能开关表单
const featureForm = reactive({
  merchantEnable: true,
  miniAppEnable: true
})

// 版本对话框
const versionDialogVisible = ref(false)
const versionDialogTitle = ref('新增版本')
const versionForm = reactive({
  id: '',
  version: '',
  updateTime: '',
  updateContent: '',
  operator: ''
})

// 处理新增版本
const handleAddVersion = () => {
  versionDialogTitle.value = '新增版本'
  Object.assign(versionForm, {
    id: '',
    version: '',
    updateTime: new Date(),
    updateContent: '',
    operator: 'admin'
  })
  versionDialogVisible.value = true
}

// 处理编辑版本
const handleEditVersion = (row: any) => {
  versionDialogTitle.value = '编辑版本'
  Object.assign(versionForm, {
    id: row.id,
    version: row.version,
    updateTime: new Date(row.updateTime),
    updateContent: row.updateContent,
    operator: row.operator
  })
  versionDialogVisible.value = true
}

// 处理删除版本
const handleDeleteVersion = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该版本记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    // 这里应该调用后端接口删除版本
    versionList.value = versionList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  } catch (error) {
    // 取消删除
  }
}

// 处理保存版本
const handleSaveVersion = () => {
  // 这里应该调用后端接口保存版本
  if (versionForm.id) {
    // 编辑
    const index = versionList.value.findIndex(item => item.id === versionForm.id)
    if (index !== -1) {
      versionList.value[index] = {
        ...versionList.value[index],
        version: versionForm.version,
        updateTime: versionForm.updateTime.toISOString().slice(0, 19).replace('T', ' '),
        updateContent: versionForm.updateContent,
        operator: versionForm.operator
      }
    }
    ElMessage.success('编辑成功')
  } else {
    // 新增
    const newVersion = {
      id: versionList.value.length + 1,
      version: versionForm.version,
      updateTime: versionForm.updateTime.toISOString().slice(0, 19).replace('T', ' '),
      updateContent: versionForm.updateContent,
      operator: versionForm.operator
    }
    versionList.value.unshift(newVersion)
    ElMessage.success('新增成功')
  }
  versionDialogVisible.value = false
}

// 处理功能开关切换
const handleFeatureToggle = (type: string) => {
  // 这里应该调用后端接口更新功能开关状态
  ElMessage.success(`${type === 'merchant' ? '商家端' : '小程序端'}全民团长功能已${featureForm[type === 'merchant' ? 'merchantEnable' : 'miniAppEnable'] ? '开启' : '关闭'}`)
}

// 处理分页
const handleSizeChange = () => {
  // 这里应该调用后端接口查询版本列表
}

const handlePageChange = () => {
  // 这里应该调用后端接口查询版本列表
}
</script>

<style lang="scss" scoped>
.system-version-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .version-section,
  .feature-section {
    margin-bottom: 30px;

    h3 {
      margin: 0 0 15px 0;
      font-size: 16px;
      font-weight: 500;
    }
  }

  .version-list {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .feature-toggle {
    .feature-card {
      .feature-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .feature-info {
          h4 {
            margin: 0 0 5px 0;
            font-size: 14px;
          }

          p {
            margin: 0;
            font-size: 12px;
            color: #606266;
          }
        }

        .feature-switches {
          display: flex;
          gap: 20px;
        }
      }
    }
  }
}
</style>