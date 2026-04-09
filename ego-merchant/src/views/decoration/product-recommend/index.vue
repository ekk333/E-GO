<template>
  <div class="product-recommend-container">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>商品推荐</span>
          <el-button type="primary" size="small" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加推荐
          </el-button>
        </div>
      </template>
      <el-table :data="recommendList" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="商品" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="product-detail">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-price">¥{{ row.price }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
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
import { Plus, Picture } from '@element-plus/icons-vue'

const recommendList = ref([
  { id: 1, productName: '新疆阿克苏冰糖心苹果', price: 68.00, sort: 1, isActive: 1 },
  { id: 2, productName: '内蒙古风干牛肉干', price: 128.00, sort: 2, isActive: 1 },
  { id: 3, productName: '云南高原蓝莓', price: 88.00, sort: 3, isActive: 0 }
])

const handleAdd = () => {
  ElMessage.info('添加推荐商品功能')
}

const handleEdit = (row: any) => {
  ElMessage.info('编辑推荐商品功能')
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要删除该推荐吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    recommendList.value = recommendList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.product-recommend-container {
  padding: 20px;
}

.table-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;

  .product-image-placeholder {
    width: 50px;
    height: 50px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 20px;
    flex-shrink: 0;
  }

  .product-detail {
    .product-name {
      font-size: 14px;
      color: #303133;
    }

    .product-price {
      font-size: 12px;
      color: #f56c6c;
    }
  }
}
</style>
