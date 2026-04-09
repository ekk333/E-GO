<template>
  <div class="store-info-container">
    <el-card class="form-card">
      <template #header>
        <span>店铺信息</span>
      </template>
      <el-form :model="storeInfo" label-width="120px">
        <el-form-item label="店铺名称">
          <el-input v-model="storeInfo.name" placeholder="请输入店铺名称" style="width: 300px" />
        </el-form-item>
        <el-form-item label="店铺Logo">
          <div class="logo-upload">
            <div class="logo-placeholder">
              <el-icon><Shop /></el-icon>
            </div>
            <el-button type="primary" size="small">上传Logo</el-button>
          </div>
        </el-form-item>
        <el-form-item label="店铺简介">
          <el-input v-model="storeInfo.description" type="textarea" :rows="3" placeholder="请输入店铺简介" style="width: 400px" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="storeInfo.phone" placeholder="请输入联系电话" style="width: 200px" />
        </el-form-item>
        <el-form-item label="店铺地址">
          <el-input v-model="storeInfo.address" placeholder="请输入店铺地址" style="width: 400px" />
        </el-form-item>
        <el-form-item label="营业时间">
          <el-time-picker
            v-model="storeInfo.startTime"
            placeholder="开始时间"
            style="width: 150px"
          />
          <span style="margin: 0 12px;">至</span>
          <el-time-picker
            v-model="storeInfo.endTime"
            placeholder="结束时间"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="店铺状态">
          <el-switch v-model="storeInfo.isOpen" />
          <span class="status-text">{{ storeInfo.isOpen ? '营业中' : '休息中' }}</span>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Shop } from '@element-plus/icons-vue'

const storeInfo = reactive({
  name: '易购社区小店 精选商城',
  description: '专注原产地直供优质农产品，为您带来最地道的家乡味道。',
  phone: '400-888-9999',
  address: '上海市浦东新区张江高科技园区',
  startTime: new Date(2024, 0, 1, 9, 0),
  endTime: new Date(2024, 0, 1, 22, 0),
  isOpen: true
})

const handleSave = () => {
  ElMessage.success('保存成功')
}
</script>

<style scoped lang="scss">
.store-info-container {
  padding: 20px;
}

.logo-upload {
  display: flex;
  align-items: center;
  gap: 16px;

  .logo-placeholder {
    width: 100px;
    height: 100px;
    background: #f5f7fa;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 40px;
    border: 1px dashed #dcdfe6;
  }
}

.status-text {
  margin-left: 12px;
  color: #67c23a;
}
</style>
