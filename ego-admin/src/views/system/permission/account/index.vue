<template>
  <div class="system-account-container">
    <el-card>
      <div class="section-header">
        <span>账号管理</span>
        <el-button type="primary" @click="handleAdd">新增账号</el-button>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="用户名">
            <el-input v-model="searchForm.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态">
              <el-option label="全部" :value="''" />
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 账号列表 -->
      <div class="data-table">
        <el-table :data="accountList" border stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="username" label="用户名" width="180" />
          <el-table-column prop="name" label="姓名" width="120" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="roleName" label="角色" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-switch v-model="row.status" @change="handleStatusChange(row)" />
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180" />
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" label-width="120px">
        <el-form-item label="用户名" required>
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" required v-if="!form.id">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="姓名" required>
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="角色" required>
          <el-select v-model="form.roleId" placeholder="请选择角色">
            <el-option v-for="role in roleList" :key="role.id" :label="role.name" :value="role.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  username: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 账号列表
const accountList = ref([
  {
    id: 1,
    username: 'admin',
    name: '管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    roleName: '超级管理员',
    status: 1,
    createTime: '2026-01-01 00:00:00'
  },
  {
    id: 2,
    username: 'operation',
    name: '运营员',
    email: 'operation@example.com',
    phone: '13800138001',
    roleName: '运营员',
    status: 1,
    createTime: '2026-01-02 00:00:00'
  },
  {
    id: 3,
    username: 'finance',
    name: '财务',
    email: 'finance@example.com',
    phone: '13800138002',
    roleName: '财务',
    status: 1,
    createTime: '2026-01-03 00:00:00'
  }
])

// 角色列表
const roleList = ref([
  { id: 1, name: '超级管理员' },
  { id: 2, name: '运营员' },
  { id: 3, name: '财务' },
  { id: 4, name: '客服' }
])

// 对话框
const dialogVisible = ref(false)
const dialogTitle = ref('新增账号')
const form = reactive({
  id: '',
  username: '',
  password: '',
  name: '',
  email: '',
  phone: '',
  roleId: '',
  status: 1
})

// 处理新增
const handleAdd = () => {
  dialogTitle.value = '新增账号'
  Object.assign(form, {
    id: '',
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    roleId: '',
    status: 1
  })
  dialogVisible.value = true
}

// 处理编辑
const handleEdit = (row: any) => {
  dialogTitle.value = '编辑账号'
  Object.assign(form, {
    id: row.id,
    username: row.username,
    name: row.name,
    email: row.email,
    phone: row.phone,
    roleId: row.roleId || '',
    status: row.status
  })
  dialogVisible.value = true
}

// 处理删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该账号吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    // 这里应该调用后端接口删除账号
    accountList.value = accountList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  } catch (error) {
    // 取消删除
  }
}

// 处理状态变更
const handleStatusChange = (row: any) => {
  // 这里应该调用后端接口更新状态
  ElMessage.success(`账号状态已${row.status ? '启用' : '禁用'}`)
}

// 处理保存
const handleSave = () => {
  // 这里应该调用后端接口保存账号
  if (form.id) {
    // 编辑
    const index = accountList.value.findIndex(item => item.id === form.id)
    if (index !== -1) {
      accountList.value[index] = {
        ...accountList.value[index],
        username: form.username,
        name: form.name,
        email: form.email,
        phone: form.phone,
        status: form.status
      }
    }
    ElMessage.success('编辑成功')
  } else {
    // 新增
    const newAccount = {
      id: accountList.value.length + 1,
      username: form.username,
      name: form.name,
      email: form.email,
      phone: form.phone,
      roleName: roleList.value.find(r => r.id === form.roleId)?.name || '',
      status: form.status,
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    accountList.value.unshift(newAccount)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
}

// 处理搜索
const handleSearch = () => {
  // 这里应该调用后端接口查询账号
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.username = ''
  searchForm.status = ''
  handleSearch()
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
.system-account-container {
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