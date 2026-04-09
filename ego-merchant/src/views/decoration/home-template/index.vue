<template>
  <div class="home-container">
    <el-card class="banner-card">
      <template #header>
        <div class="card-header">
          <span>首页横幅</span>
          <el-button type="primary" size="small" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加横幅
          </el-button>
        </div>
      </template>
      <el-table :data="bannerList" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="图片" width="200">
          <template #default="{ row }">
            <div class="banner-image-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="150" />
        <el-table-column prop="link" label="链接" min-width="150" show-overflow-tooltip />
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
import { Plus, Picture } from '@element-plus/icons-vue'

const bannerList = ref([
  { id: 1, title: '新年特惠', link: '/promotion/new-year', isActive: 1 },
  { id: 2, title: '限时秒杀', link: '/flash-sale', isActive: 1 },
  { id: 3, title: '新品上市', link: '/product/new', isActive: 0 }
])

const handleAdd = () => {
  ElMessage.info('添加横幅功能')
}

const handleEdit = (row: any) => {
  ElMessage.info('编辑横幅功能')
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要删除该横幅吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    bannerList.value = bannerList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.home-container {
  padding: 20px;
}

.banner-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.banner-image-placeholder {
  width: 180px;
  height: 60px;
  background: #f5f7fa;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 24px;
}
</style>
