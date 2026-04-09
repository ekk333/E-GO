<template>
  <div class="store-status-container">
    <el-card class="status-card">
      <template #header>
        <span>店铺状态</span>
      </template>
      <el-form :model="statusForm" label-width="120px">
        <el-form-item label="当前状态">
          <el-tag :type="statusForm.isOpen ? 'success' : 'danger'" size="large">
            {{ statusForm.isOpen ? '营业中' : '休息中' }}
          </el-tag>
        </el-form-item>
        <el-form-item label="开启/关闭店铺">
          <el-switch v-model="statusForm.isOpen" @change="handleStatusChange" />
          <span class="status-tip">{{ statusForm.isOpen ? '店铺已开启，客户可以正常下单' : '店铺已关闭，暂停营业' }}</span>
        </el-form-item>
        <el-form-item label="营业时间">
          <el-time-picker
            v-model="statusForm.startTime"
            placeholder="开始时间"
            style="width: 150px"
          />
          <span style="margin: 0 12px;">至</span>
          <el-time-picker
            v-model="statusForm.endTime"
            placeholder="结束时间"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="自动上下架">
          <el-switch v-model="statusForm.autoToggle" />
          <span class="status-tip">开启后按营业时间自动切换店铺状态</span>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存设置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="status-card">
      <template #header>
        <span>状态提醒</span>
      </template>
      <el-table :data="reminderList" border stripe size="small">
        <el-table-column prop="title" label="提醒标题" min-width="150" />
        <el-table-column prop="content" label="提醒内容" min-width="250" show-overflow-tooltip />
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'unread' ? 'warning' : 'info'" size="small">
              {{ row.status === 'unread' ? '未读' : '已读' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'

const statusForm = reactive({
  isOpen: true,
  startTime: new Date(2024, 0, 1, 9, 0),
  endTime: new Date(2024, 0, 1, 22, 0),
  autoToggle: false
})

const reminderList = reactive([
  { title: '资质证书即将过期', content: '您的食品经营许可证将于30天后过期，请及时更新。', time: '2024-01-15 10:00:00', status: 'unread' },
  { title: '店铺评分提升', content: '恭喜！您的店铺评分从上月的4.5提升到了4.8分。', time: '2024-01-14 09:00:00', status: 'unread' },
  { title: '新订单提醒', content: '您有3个新订单待处理，请及时发货。', time: '2024-01-15 08:30:00', status: 'read' },
  { title: '活动提醒', content: '新年促销活动即将开始，请及时设置优惠商品。', time: '2024-01-13 14:00:00', status: 'read' }
])

const handleStatusChange = () => {
  ElMessage.success(`店铺已${statusForm.isOpen ? '营业' : '关闭'}`)
}

const handleSave = () => {
  ElMessage.success('保存成功')
}
</script>

<style scoped lang="scss">
.store-status-container {
  padding: 20px;
}

.status-card {
  margin-bottom: 20px;
  max-width: 800px;
}

.status-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 12px;
}
</style>
