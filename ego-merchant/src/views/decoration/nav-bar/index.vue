<template>
  <div class="nav-bar-container">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>导航栏配置</span>
          <el-button type="primary" size="small" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加导航
          </el-button>
        </div>
      </template>
      <el-table :data="navList" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="导航名称" min-width="150" />
        <el-table-column prop="icon" label="图标" width="100" align="center">
          <template #default="{ row }">
            <el-icon size="20">
              <component :is="row.icon" />
            </el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="link" label="链接" min-width="150" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const navList = ref([
  { id: 1, name: '首页', icon: 'HomeFilled', link: '/', sort: 1, isActive: 1 },
  { id: 2, name: '商品', icon: 'Goods', link: '/product/list', sort: 2, isActive: 1 },
  { id: 3, name: '购物车', icon: 'ShoppingCart', link: '/cart', sort: 3, isActive: 1 },
  { id: 4, name: '我的', icon: 'User', link: '/user', sort: 4, isActive: 1 }
])

const handleAdd = () => {
  ElMessage.info('添加导航功能')
}

const handleEdit = (row: any) => {
  ElMessage.info('编辑导航功能')
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要删除该导航吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    navList.value = navList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.nav-bar-container {
  padding: 20px;
}

.table-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
