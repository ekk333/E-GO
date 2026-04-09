<template>
  <div class="merchant-info-container">
    <el-card>
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="商家名称">
            <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
          </el-form-item>
          <el-form-item label="商家账号">
            <el-input v-model="searchForm.account" placeholder="请输入商家账号" clearable />
          </el-form-item>
          <el-form-item label="账号状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="正常" :value="1" />
              <el-option label="冻结" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="account" label="商家账号" width="120" />
        <el-table-column prop="contactName" label="联系人" width="100" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="address" label="经营地址" min-width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '正常' : '冻结' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="warning" @click="handleResetPassword(row)">重置密码</el-button>
            <el-button link type="danger" @click="handleToggleStatus(row)">
              {{ row.status === 1 ? '冻结' : '解封' }}
            </el-button>
            <el-button link type="success" @click="handleViewLogs(row)">登录日志</el-button>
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
    </el-card>

    <!-- 商家分类管理模块 -->
    <el-card style="margin-top: 20px;">
      <MerchantCategory />
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog v-model="editVisible" title="编辑商家信息" width="600px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="商家名称" required>
          <el-input v-model="editForm.merchantName" placeholder="请输入商家名称" />
        </el-form-item>
        <el-form-item label="联系人" required>
          <el-input v-model="editForm.contactName" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="手机号" required>
          <el-input v-model="editForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="经营地址" required>
          <el-input v-model="editForm.address" placeholder="请输入经营地址" />
        </el-form-item>
        <el-form-item label="所属分类">
          <el-select v-model="editForm.categoryIds" multiple placeholder="请选择分类" style="width: 100%">
            <el-option 
              v-for="category in allCategories" 
              :key="category.id" 
              :label="category.name" 
              :value="category.id" 
            />
          </el-select>
          <div class="form-tip">可选择多个分类，用于商家商品管理</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="handleEditConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 重置密码对话框 -->
    <el-dialog v-model="resetPwdVisible" title="重置密码" width="400px">
      <el-form :model="resetPwdForm" label-width="80px">
        <el-form-item label="新密码" required>
          <el-input v-model="resetPwdForm.password" type="password" placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" required>
          <el-input v-model="resetPwdForm.confirmPassword" type="password" placeholder="请确认新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetPwdVisible = false">取消</el-button>
        <el-button type="primary" @click="handleResetPwdConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 登录日志对话框 -->
    <el-dialog v-model="logsVisible" title="登录日志" width="800px">
      <el-table :data="loginLogs" border>
        <el-table-column prop="loginTime" label="登录时间" width="180" />
        <el-table-column prop="loginIP" label="登录 IP" width="150" />
        <el-table-column prop="loginAddress" label="登录地点" min-width="200" />
        <el-table-column prop="device" label="登录设备" min-width="150" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import MerchantCategory from '@/components/MerchantCategory.vue'
import { useCategoryStore } from '@/composables/useCategoryStore'

const { allCategoryOptions } = useCategoryStore()

const loading = ref(false)
const editVisible = ref(false)
const resetPwdVisible = ref(false)
const logsVisible = ref(false)
const currentRow = ref<any>({})

// 搜索表单
const searchForm = reactive({
  merchantName: '',
  account: '',
  status: null
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 商家数据
const tableData = ref([
  {
    id: 1,
    merchantName: '某某社区超市',
    account: 'merchant001',
    contactName: '张三',
    phone: '13800138000',
    address: '北京市朝阳区某某街道',
    status: 1,
    createTime: '2024-01-15 10:30:00',
    categoryIds: [1, 3] // 关联的分类ID
  },
  {
    id: 2,
    merchantName: '便利小店',
    account: 'merchant002',
    contactName: '李四',
    phone: '13900139000',
    address: '北京市海淀区某某小区',
    status: 1,
    createTime: '2024-01-14 14:20:00',
    categoryIds: [2] // 关联的分类ID
  }
])

// 编辑表单
const editForm = reactive({
  merchantName: '',
  contactName: '',
  phone: '',
  address: '',
  categoryIds: [] as number[]
})

// 重置密码表单
const resetPwdForm = reactive({
  password: '',
  confirmPassword: ''
})

// 登录日志
const loginLogs = ref([
  {
    loginTime: '2024-01-20 09:30:00',
    loginIP: '192.168.1.100',
    loginAddress: '北京市朝阳区',
    device: 'Chrome 浏览器'
  },
  {
    loginTime: '2024-01-19 14:20:00',
    loginIP: '192.168.1.101',
    loginAddress: '北京市海淀区',
    device: 'Safari 浏览器'
  }
])

// 所有分类选项
const allCategories = computed(() => {
  return allCategoryOptions.value
})

// 处理搜索
const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

// 处理重置
const handleReset = () => {
  searchForm.merchantName = ''
  searchForm.account = ''
  searchForm.status = null
  handleSearch()
}

// 处理编辑
const handleEdit = (row: any) => {
  currentRow.value = { ...row }
  Object.assign(editForm, {
    merchantName: row.merchantName,
    contactName: row.contactName,
    phone: row.phone,
    address: row.address,
    categoryIds: row.categoryIds || []
  })
  editVisible.value = true
}

// 处理编辑确认
const handleEditConfirm = () => {
  // 更新商家数据
  const index = tableData.value.findIndex(item => item.id === currentRow.value.id)
  if (index > -1) {
    tableData.value[index] = {
      ...tableData.value[index],
      merchantName: editForm.merchantName,
      contactName: editForm.contactName,
      phone: editForm.phone,
      address: editForm.address,
      categoryIds: editForm.categoryIds
    }
  }
  editVisible.value = false
  ElMessage.success('修改成功')
}

// 处理重置密码
const handleResetPassword = (row: any) => {
  currentRow.value = { ...row }
  resetPwdForm.password = ''
  resetPwdForm.confirmPassword = ''
  resetPwdVisible.value = true
}

// 处理重置密码确认
const handleResetPwdConfirm = () => {
  if (!resetPwdForm.password) {
    ElMessage.warning('请输入新密码')
    return
  }
  if (resetPwdForm.password !== resetPwdForm.confirmPassword) {
    ElMessage.error('两次密码输入不一致')
    return
  }
  resetPwdVisible.value = false
  ElMessage.success('密码重置成功')
}

// 处理状态切换
const handleToggleStatus = (row: any) => {
  const action = row.status === 1 ? '冻结' : '解封'
  ElMessageBox.confirm(`确定要${action}该商家账号吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = row.status === 1 ? 0 : 1
    ElMessage.success(`${action}成功`)
  })
}

// 处理查看日志
const handleViewLogs = (row: any) => {
  currentRow.value = { ...row }
  logsVisible.value = true
}

// 处理分页大小变化
const handleSizeChange = () => {
  handleSearch()
}

// 处理页码变化
const handlePageChange = () => {
  handleSearch()
}

// 组件挂载时初始化
onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.merchant-info-container {
  .search-bar {
    margin-bottom: 20px;
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }

  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
  }
}
</style>
