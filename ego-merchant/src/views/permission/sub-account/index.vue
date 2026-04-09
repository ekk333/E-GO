<template>
  <div class="sub-account-container">
    <el-card class="header-card">
      <template #header>
        <div class="card-header">
          <span>子账号列表</span>
          <el-button type="primary" @click="handleCreate">
            <el-icon><Plus /></el-icon>
            新增子账号
          </el-button>
        </div>
      </template>

      <el-table :data="accountList" border stripe>
        <el-table-column prop="username" label="账号" width="140" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : 'primary'" size="small">
              {{ row.role === 'admin' ? '管理员' : '操作员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="permissions" label="权限范围" min-width="200">
          <template #default="{ row }">
            <div class="permission-tags">
              <el-tag
                v-for="perm in row.permissions"
                :key="perm"
                size="small"
                type="info"
              >
                {{ getPermissionLabel(perm) }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录" width="160" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="warning" link size="small" @click="handleResetPwd(row)">重置密码</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '新增子账号' : '编辑子账号'"
      width="600px"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入账号"
            :disabled="dialogType === 'edit'"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="初始密码" prop="password" v-if="dialogType === 'create'">
          <el-input v-model="form.password" type="password" placeholder="请输入初始密码" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-radio-group v-model="form.role">
            <el-radio value="operator">操作员</el-radio>
            <el-radio value="admin">管理员</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="权限分配" prop="permissions">
          <el-checkbox-group v-model="form.permissions">
            <el-checkbox value="order:view">订单查看</el-checkbox>
            <el-checkbox value="order:操作">订单操作</el-checkbox>
            <el-checkbox value="order:export">订单导出</el-checkbox>
            <el-checkbox value="product:view">商品查看</el-checkbox>
            <el-checkbox value="product:manage">商品管理</el-checkbox>
            <el-checkbox value="product:publish">商品发布</el-checkbox>
            <el-checkbox value="verify">核销权限</el-checkbox>
            <el-checkbox value="refund">售后处理</el-checkbox>
            <el-checkbox value="review">评价管理</el-checkbox>
            <el-checkbox value="marketing">营销活动</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="resetPwdVisible" title="重置密码" width="400px">
      <el-form ref="resetPwdFormRef" :model="resetPwdForm" :rules="resetPwdRules" label-width="80px">
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="resetPwdForm.newPassword" type="password" placeholder="请输入新密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="resetPwdForm.confirmPassword" type="password" placeholder="请确认新密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetPwdVisible = false">取消</el-button>
        <el-button type="primary" @click="handleResetPwdSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const accountList = ref([
  {
    username: 'operator01',
    name: '张三',
    phone: '13800138001',
    role: 'operator',
    permissions: ['order:view', 'order:操作', 'verify', 'refund'],
    lastLoginTime: '2024-01-15 14:30:25',
    status: 1
  },
  {
    username: 'operator02',
    name: '李四',
    phone: '13800138002',
    role: 'operator',
    permissions: ['order:view', 'order:export', 'product:view', 'product:manage'],
    lastLoginTime: '2024-01-15 10:15:30',
    status: 1
  },
  {
    username: 'operator03',
    name: '王五',
    phone: '13800138003',
    role: 'operator',
    permissions: ['order:view', 'product:view', 'product:publish', 'marketing'],
    lastLoginTime: '2024-01-14 16:45:00',
    status: 1
  },
  {
    username: 'operator04',
    name: '赵六',
    phone: '13800138004',
    role: 'operator',
    permissions: ['order:view', 'order:操作', 'order:export', 'verify'],
    lastLoginTime: '2024-01-13 09:20:15',
    status: 0
  }
])

const dialogVisible = ref(false)
const dialogType = ref<'create' | 'edit'>('create')
const formRef = ref()
const resetPwdFormRef = ref()

const form = reactive({
  username: '',
  name: '',
  phone: '',
  password: '',
  role: 'operator',
  permissions: [] as string[],
  status: 1
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入初始密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  permissions: [{ required: true, message: '请选择权限', trigger: 'change' }]
}

const resetPwdVisible = ref(false)
const currentAccount = ref<any>(null)

const resetPwdForm = reactive({
  newPassword: '',
  confirmPassword: ''
})

const resetPwdRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (value !== resetPwdForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const permissionMap: Record<string, string> = {
  'order:view': '订单查看',
  'order:操作': '订单操作',
  'order:export': '订单导出',
  'product:view': '商品查看',
  'product:manage': '商品管理',
  'product:publish': '商品发布',
  'verify': '核销权限',
  'refund': '售后处理',
  'review': '评价管理',
  'marketing': '营销活动'
}

const getPermissionLabel = (perm: string) => {
  return permissionMap[perm] || perm
}

const handleCreate = () => {
  dialogType.value = 'create'
  Object.assign(form, {
    username: '',
    name: '',
    phone: '',
    password: '',
    role: 'operator',
    permissions: [],
    status: 1
  })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogType.value = 'edit'
  Object.assign(form, {
    username: row.username,
    name: row.name,
    phone: row.phone,
    password: '',
    role: row.role,
    permissions: [...row.permissions],
    status: row.status
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      if (dialogType.value === 'create') {
        ElMessage.success('子账号创建成功')
      } else {
        ElMessage.success('子账号信息更新成功')
      }
      dialogVisible.value = false
    }
  })
}

const handleResetPwd = (row: any) => {
  currentAccount.value = row
  resetPwdForm.newPassword = ''
  resetPwdForm.confirmPassword = ''
  resetPwdVisible.value = true
}

const handleResetPwdSubmit = async () => {
  await resetPwdFormRef.value.validate((valid: boolean) => {
    if (valid) {
      ElMessage.success('密码重置成功')
      resetPwdVisible.value = false
    }
  })
}

const handleStatusChange = (row: any) => {
  const action = row.status === 1 ? '启用' : '禁用'
  ElMessage.success(`${action}账号成功`)
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除子账号「${row.username}」吗？删除后该账号将无法登录。`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = accountList.value.findIndex(item => item.username === row.username)
    if (index > -1) {
      accountList.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.sub-account-container {
  padding: 20px;
}

.header-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.permission-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;

  .el-tag {
    margin-right: 0;
  }
}
</style>
