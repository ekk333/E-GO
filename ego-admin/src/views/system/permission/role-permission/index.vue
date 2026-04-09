<template>
  <div class="system-role-permission-container">
    <el-card>
      <div class="section-header">
        <span>角色权限配置</span>
        <el-button type="primary" @click="handleAddRole">新增角色</el-button>
      </div>

      <!-- 角色列表 -->
      <div class="role-list">
        <el-card v-for="role in roleList" :key="role.id" class="role-card">
          <div class="role-header">
            <div class="role-info">
              <h3>{{ role.name }}</h3>
              <p>{{ role.description }}</p>
            </div>
            <div class="role-actions">
              <el-button size="small" type="primary" @click="handleEditRole(role)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDeleteRole(role)">删除</el-button>
              <el-button size="small" @click="handleConfigurePermission(role)">配置权限</el-button>
            </div>
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 新增/编辑角色对话框 -->
    <el-dialog v-model="roleDialogVisible" :title="roleDialogTitle" width="500px">
      <el-form :model="roleForm" label-width="100px">
        <el-form-item label="角色名称" required>
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色描述">
          <el-input v-model="roleForm.description" type="textarea" placeholder="请输入角色描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRole">保存</el-button>
      </template>
    </el-dialog>

    <!-- 权限配置对话框 -->
    <el-dialog v-model="permissionDialogVisible" :title="`配置${currentRole?.name}权限`" width="800px">
      <div class="permission-config">
        <el-form :model="permissionForm">
          <!-- 菜单权限 -->
          <el-form-item label="菜单访问权限">
            <el-tree
              v-model="permissionForm.menuPermissions"
              :data="menuTree"
              show-checkbox
              node-key="id"
              check-strictly
              default-expand-all
            />
          </el-form-item>

          <!-- 操作权限 -->
          <el-form-item label="操作权限">
            <el-checkbox-group v-model="permissionForm.actionPermissions">
              <el-checkbox label="add">新增</el-checkbox>
              <el-checkbox label="edit">编辑</el-checkbox>
              <el-checkbox label="delete">删除</el-checkbox>
              <el-checkbox label="export">导出</el-checkbox>
              <el-checkbox label="import">导入</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePermission">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 角色列表
const roleList = ref([
  {
    id: 1,
    name: '超级管理员',
    description: '拥有系统所有权限'
  },
  {
    id: 2,
    name: '运营员',
    description: '负责平台运营管理'
  },
  {
    id: 3,
    name: '财务',
    description: '负责财务相关操作'
  },
  {
    id: 4,
    name: '客服',
    description: '负责客服相关操作'
  }
])

// 菜单树
const menuTree = ref([
  {
    id: 1,
    label: '数据中心',
    children: [
      { id: 11, label: '核心数据' },
      { id: 12, label: '趋势分析' },
      { id: 13, label: '运营分析' }
    ]
  },
  {
    id: 2,
    label: '商户管理',
    children: [
      { id: 21, label: '入驻申请' },
      { id: 22, label: '商家信息' }
    ]
  },
  {
    id: 3,
    label: '商品管理',
    children: [
      { id: 31, label: '商品列表' },
      { id: 32, label: '商品分类' }
    ]
  }
])

// 角色对话框
const roleDialogVisible = ref(false)
const roleDialogTitle = ref('新增角色')
const roleForm = reactive({
  id: '',
  name: '',
  description: ''
})

// 权限对话框
const permissionDialogVisible = ref(false)
const currentRole = ref<any>(null)
const permissionForm = reactive({
  menuPermissions: [] as number[],
  actionPermissions: [] as string[]
})

// 处理新增角色
const handleAddRole = () => {
  roleDialogTitle.value = '新增角色'
  Object.assign(roleForm, {
    id: '',
    name: '',
    description: ''
  })
  roleDialogVisible.value = true
}

// 处理编辑角色
const handleEditRole = (role: any) => {
  roleDialogTitle.value = '编辑角色'
  Object.assign(roleForm, {
    id: role.id,
    name: role.name,
    description: role.description
  })
  roleDialogVisible.value = true
}

// 处理删除角色
const handleDeleteRole = async (role: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该角色吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    // 这里应该调用后端接口删除角色
    roleList.value = roleList.value.filter(item => item.id !== role.id)
    ElMessage.success('删除成功')
  } catch (error) {
    // 取消删除
  }
}

// 处理配置权限
const handleConfigurePermission = (role: any) => {
  currentRole.value = role
  // 这里应该调用后端接口获取角色的权限配置
  // 暂时使用模拟数据
  permissionForm.menuPermissions = [1, 11, 12]
  permissionForm.actionPermissions = ['add', 'edit', 'export']
  permissionDialogVisible.value = true
}

// 处理保存角色
const handleSaveRole = () => {
  // 这里应该调用后端接口保存角色
  if (roleForm.id) {
    // 编辑
    const index = roleList.value.findIndex(item => item.id === roleForm.id)
    if (index !== -1) {
      roleList.value[index] = {
        ...roleList.value[index],
        name: roleForm.name,
        description: roleForm.description
      }
    }
    ElMessage.success('编辑成功')
  } else {
    // 新增
    const newRole = {
      id: roleList.value.length + 1,
      name: roleForm.name,
      description: roleForm.description
    }
    roleList.value.push(newRole)
    ElMessage.success('新增成功')
  }
  roleDialogVisible.value = false
}

// 处理保存权限
const handleSavePermission = () => {
  // 这里应该调用后端接口保存权限配置
  ElMessage.success('权限配置保存成功')
  permissionDialogVisible.value = false
}
</script>

<style lang="scss" scoped>
.system-role-permission-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .role-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;

    .role-card {
      .role-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;

        .role-info {
          h3 {
            margin: 0 0 5px 0;
            font-size: 16px;
          }

          p {
            margin: 0;
            font-size: 14px;
            color: #606266;
          }
        }

        .role-actions {
          display: flex;
          gap: 10px;
        }
      }
    }
  }

  .permission-config {
    max-height: 400px;
    overflow-y: auto;
  }
}
</style>