<template>
  <div class="account-management-container">
    <el-card>
      <div class="card-header">
        <span>商家账户管理</span>
        <el-button type="primary" @click="handleAddAccount">
          <el-icon><Plus /></el-icon>
          <span>添加账户</span>
        </el-button>
      </div>

      <!-- 搜索表单 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="账户类型">
            <el-select v-model="searchForm.accountType" placeholder="请选择账户类型">
              <el-option label="全部" value="" />
              <el-option label="主账户" value="1" />
              <el-option label="子账户" value="2" />
              <el-option label="员工账户" value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="账户状态">
            <el-select v-model="searchForm.status" placeholder="请选择账户状态">
              <el-option label="全部" value="" />
              <el-option label="启用" value="1" />
              <el-option label="禁用" value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="searchForm.keyword" placeholder="请输入账户名称/手机号" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 账户列表 -->
      <el-table :data="accountList" border style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="账户ID" width="80" />
        <el-table-column prop="accountName" label="账户名称" width="120" />
        <el-table-column prop="phone" label="手机号码" width="120" />
        <el-table-column prop="accountType" label="账户类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.accountType === 1 ? 'primary' : row.accountType === 2 ? 'success' : 'info'">
              {{ row.accountType === 1 ? '主账户' : row.accountType === 2 ? '子账户' : '员工账户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="merchantName" label="所属商家" width="150" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-switch v-model="row.status" @change="handleStatusChange(row)" />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column prop="lastLoginTime" label="最后登录时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEditAccount(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteAccount(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 添加/编辑账户对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="accountForm" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="账户名称" prop="accountName">
          <el-input v-model="accountForm.accountName" placeholder="请输入账户名称" />
        </el-form-item>
        <el-form-item label="手机号码" prop="phone">
          <el-input v-model="accountForm.phone" placeholder="请输入手机号码" />
        </el-form-item>
        <el-form-item label="账户类型" prop="accountType">
          <el-select v-model="accountForm.accountType" placeholder="请选择账户类型">
            <el-option label="主账户" value="1" />
            <el-option label="子账户" value="2" />
            <el-option label="员工账户" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属商家" prop="merchantId">
          <el-select v-model="accountForm.merchantId" placeholder="请选择商家">
            <el-option v-for="merchant in merchantList" :key="merchant.id" :label="merchant.merchantName" :value="merchant.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!accountForm.id">
          <el-input v-model="accountForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword" v-if="!accountForm.id">
          <el-input v-model="accountForm.confirmPassword" type="password" placeholder="请确认密码" />
        </el-form-item>
        <el-form-item label="账户状态">
          <el-switch v-model="accountForm.status" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="accountForm.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveAccount">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useMerchantAccount } from '@/composables/useMerchantAccount'

const {
  merchantAccounts,
  merchantList,
  addAccount,
  updateAccount,
  deleteAccount,
  toggleAccountStatus
} = useMerchantAccount()

// 搜索表单
const searchForm = reactive({
  accountType: '',
  status: '',
  keyword: ''
})

// 分页配置
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 账户表单
const accountForm = reactive({
  id: 0,
  accountName: '',
  phone: '',
  accountType: 1,
  merchantId: 0,
  password: '',
  confirmPassword: '',
  status: 1,
  remark: ''
})

// 表单验证规则
const formRules = {
  accountName: [
    { required: true, message: '请输入账户名称', trigger: 'blur' },
    { min: 2, max: 50, message: '账户名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  accountType: [
    { required: true, message: '请选择账户类型', trigger: 'change' }
  ],
  merchantId: [
    { required: true, message: '请选择所属商家', trigger: 'change' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value !== accountForm.password) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 状态管理
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref<any>(null)

// 过滤后的账户列表
const accountList = computed(() => {
  let result = [...merchantAccounts.value]
  
  // 按账户类型过滤
  if (searchForm.accountType) {
    result = result.filter(item => item.accountType.toString() === searchForm.accountType)
  }
  
  // 按状态过滤
  if (searchForm.status) {
    result = result.filter(item => item.status.toString() === searchForm.status)
  }
  
  // 按关键词搜索
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(item => 
      item.accountName.toLowerCase().includes(keyword) ||
      item.phone.includes(keyword)
    )
  }
  
  // 分页
  const start = (pagination.page - 1) * pagination.size
  const end = start + pagination.size
  return result.slice(start, end)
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
  searchForm.accountType = ''
  searchForm.status = ''
  searchForm.keyword = ''
  handleSearch()
}

// 处理分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  handleSearch()
}

// 处理页码变化
const handlePageChange = (page: number) => {
  pagination.page = page
  handleSearch()
}

// 处理添加账户
const handleAddAccount = () => {
  dialogTitle.value = '添加账户'
  Object.assign(accountForm, {
    id: 0,
    accountName: '',
    phone: '',
    accountType: 1,
    merchantId: 0,
    password: '',
    confirmPassword: '',
    status: 1,
    remark: ''
  })
  dialogVisible.value = true
}

// 处理编辑账户
const handleEditAccount = (row: any) => {
  dialogTitle.value = '编辑账户'
  Object.assign(accountForm, {
    id: row.id,
    accountName: row.accountName,
    phone: row.phone,
    accountType: row.accountType,
    merchantId: row.merchantId,
    status: row.status,
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

// 处理保存账户
const handleSaveAccount = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        loading.value = true
        
        if (accountForm.id) {
          // 编辑
          const result = await updateAccount(accountForm.id, {
            accountName: accountForm.accountName,
            phone: accountForm.phone,
            accountType: accountForm.accountType,
            merchantId: accountForm.merchantId,
            status: accountForm.status,
            remark: accountForm.remark
          })
          
          if (result) {
            ElMessage.success('账户编辑成功')
          } else {
            ElMessage.error('账户编辑失败')
          }
        } else {
          // 添加
          const merchantName = merchantList.value.find(m => m.id === accountForm.merchantId)?.merchantName || ''
          const result = await addAccount({
            accountName: accountForm.accountName,
            phone: accountForm.phone,
            accountType: accountForm.accountType,
            merchantId: accountForm.merchantId,
            merchantName,
            status: accountForm.status,
            remark: accountForm.remark
          })
          
          if (result) {
            ElMessage.success('账户添加成功')
          } else {
            ElMessage.error('账户添加失败')
          }
        }
        
        dialogVisible.value = false
      } catch (error) {
        ElMessage.error('保存失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

// 处理删除账户
const handleDeleteAccount = async (row: any) => {
  ElMessageBox.confirm(`确定要删除账户"${row.accountName}"吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      loading.value = true
      const result = await deleteAccount(row.id)
      
      if (result) {
        ElMessage.success('账户删除成功')
      } else {
        ElMessage.error('账户删除失败')
      }
    } catch (error) {
      ElMessage.error('删除失败，请稍后重试')
    } finally {
      loading.value = false
    }
  })
}

// 处理状态切换
const handleStatusChange = async (row: any) => {
  try {
    const result = await toggleAccountStatus(row.id, row.status)
    if (result) {
      ElMessage.success(`${row.status ? '启用' : '禁用'}成功`)
    } else {
      row.status = !row.status
      ElMessage.error(`${row.status ? '禁用' : '启用'}失败，请稍后重试`)
    }
  } catch (error) {
    row.status = !row.status
    ElMessage.error('操作失败，请稍后重试')
  }
}

// 组件挂载时初始化
onMounted(() => {
  handleSearch()
})
</script>

<style lang="scss" scoped>
.account-management-container {
  .card-header {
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