<template>
  <div class="notification-site">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>站内消息配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="消息模板" name="templates">
          <el-form :model="form" label-width="180px" :rules="rules" ref="formRef">
            <el-form-item label="平台公告模板" prop="templates.platform">
              <el-input v-model="form.templates.platform" type="textarea" :rows="4" placeholder="请输入平台公告模板" style="width: 600px" />
              <div class="template-hint">可用变量: {title} - 公告标题, {content} - 公告内容, {time} - 发布时间</div>
            </el-form-item>

            <el-form-item label="系统通知模板" prop="templates.system">
              <el-input v-model="form.templates.system" type="textarea" :rows="4" placeholder="请输入系统通知模板" style="width: 600px" />
              <div class="template-hint">可用变量: {content} - 通知内容, {time} - 通知时间</div>
            </el-form-item>

            <el-form-item label="商家消息模板" prop="templates.merchant">
              <el-input v-model="form.templates.merchant" type="textarea" :rows="4" placeholder="请输入商家消息模板" style="width: 600px" />
              <div class="template-hint">可用变量: {merchantName} - 商家名称, {content} - 消息内容, {time} - 发送时间</div>
            </el-form-item>

            <el-form-item label="团长消息模板" prop="templates.promoter">
              <el-input v-model="form.templates.promoter" type="textarea" :rows="4" placeholder="请输入团长消息模板" style="width: 600px" />
              <div class="template-hint">可用变量: {promoterName} - 团长名称, {content} - 消息内容, {time} - 发送时间, {commission} - 佣金金额</div>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="批量推送" name="push">
          <el-form :model="pushForm" label-width="150px" :rules="pushRules" ref="pushFormRef">
            <el-form-item label="消息类型" prop="type">
              <el-select v-model="pushForm.type" style="width: 300px">
                <el-option label="平台公告" value="platform" />
                <el-option label="系统通知" value="system" />
                <el-option label="商家消息" value="merchant" />
                <el-option label="团长消息" value="promoter" />
              </el-select>
            </el-form-item>

            <el-form-item label="消息标题" prop="title">
              <el-input v-model="pushForm.title" placeholder="请输入消息标题" style="width: 400px" />
            </el-form-item>

            <el-form-item label="消息内容" prop="content">
              <el-input v-model="pushForm.content" type="textarea" :rows="6" placeholder="请输入消息内容" style="width: 600px" />
            </el-form-item>

            <el-form-item label="推送对象" prop="targets">
              <el-checkbox-group v-model="pushForm.targets">
                <el-checkbox label="all">所有用户</el-checkbox>
                <el-checkbox label="merchants">商家</el-checkbox>
                <el-checkbox label="promoters">团长</el-checkbox>
                <el-checkbox label="users">普通用户</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="推送时间" prop="pushTime">
              <el-radio-group v-model="pushForm.pushTime">
                <el-radio label="immediately">立即推送</el-radio>
                <el-radio label="scheduled">定时推送</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="推送时间" prop="scheduledTime" v-if="pushForm.pushTime === 'scheduled'">
              <el-date-picker
                v-model="pushForm.scheduledTime"
                type="datetime"
                placeholder="选择推送时间"
                style="width: 300px"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="sendMessage" :loading="pushLoading">发送消息</el-button>
              <el-button @click="resetPushForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="推送历史" name="history">
          <el-table :data="historyList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="type" label="消息类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getTypeTag(row.type)">{{ getTypeName(row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="消息标题" min-width="200" />
            <el-table-column prop="targets" label="推送对象" width="150">
              <template #default="{ row }">
                <el-tag v-for="target in row.targets" :key="target" style="margin-right: 5px">{{ getTargetName(target) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
                  {{ row.status === 'success' ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="sendTime" label="发送时间" width="180" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="viewDetail(row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            style="margin-top: 20px"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const pushFormRef = ref()
const loading = ref(false)
const pushLoading = ref(false)
const activeTab = ref('templates')

const form = reactive({
  templates: {
    platform: '[平台公告] {title}\n\n{content}\n\n发布时间: {time}',
    system: '[系统通知] {content}\n\n通知时间: {time}',
    merchant: '[商家消息] 尊敬的{merchantName}:\n\n{content}\n\n发送时间: {time}',
    promoter: '[团长消息] 尊敬的{promoterName}:\n\n{content}\n\n发送时间: {time}\n佣金金额: {commission}元'
  }
})

const pushForm = reactive({
  type: 'platform',
  title: '',
  content: '',
  targets: [],
  pushTime: 'immediately',
  scheduledTime: ''
})

const historyList = ref([
  {
    id: 1,
    type: 'platform',
    title: '系统升级通知',
    targets: ['all', 'merchants', 'promoters'],
    status: 'success',
    sendTime: '2026-03-30 10:00:00'
  },
  {
    id: 2,
    type: 'merchant',
    title: '新商家入驻指南',
    targets: ['merchants'],
    status: 'success',
    sendTime: '2026-03-29 15:30:00'
  },
  {
    id: 3,
    type: 'promoter',
    title: '团长等级升级通知',
    targets: ['promoters'],
    status: 'success',
    sendTime: '2026-03-28 09:00:00'
  }
])

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 50
})

const rules = {
  'templates.platform': [
    { required: true, message: '请输入平台公告模板', trigger: 'blur' }
  ],
  'templates.system': [
    { required: true, message: '请输入系统通知模板', trigger: 'blur' }
  ],
  'templates.merchant': [
    { required: true, message: '请输入商家消息模板', trigger: 'blur' }
  ],
  'templates.promoter': [
    { required: true, message: '请输入团长消息模板', trigger: 'blur' }
  ]
}

const pushRules = {
  type: [
    { required: true, message: '请选择消息类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入消息标题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入消息内容', trigger: 'blur' }
  ],
  targets: [
    { required: true, message: '请选择推送对象', trigger: 'change' }
  ],
  scheduledTime: [
    { required: true, message: '请选择推送时间', trigger: 'change' }
  ]
}

const getTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    platform: 'success',
    system: 'info',
    merchant: 'warning',
    promoter: 'danger'
  }
  return typeMap[type] || 'info'
}

const getTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    platform: '平台公告',
    system: '系统通知',
    merchant: '商家消息',
    promoter: '团长消息'
  }
  return nameMap[type] || type
}

const getTargetName = (target: string) => {
  const nameMap: Record<string, string> = {
    all: '所有用户',
    merchants: '商家',
    promoters: '团长',
    users: '普通用户'
  }
  return nameMap[target] || target
}

const saveConfig = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    
    setTimeout(() => {
      loading.value = false
      ElMessage.success('配置保存成功')
    }, 1000)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const sendMessage = async () => {
  if (!pushFormRef.value) return
  
  try {
    await pushFormRef.value.validate()
    pushLoading.value = true
    
    setTimeout(() => {
      pushLoading.value = false
      ElMessage.success('消息发送成功')
      resetPushForm()
    }, 1000)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const resetPushForm = () => {
  pushForm.type = 'platform'
  pushForm.title = ''
  pushForm.content = ''
  pushForm.targets = []
  pushForm.pushTime = 'immediately'
  pushForm.scheduledTime = ''
  if (pushFormRef.value) {
    pushFormRef.value.resetFields()
  }
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看消息详情: ${row.title}`)
}

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style scoped>
.notification-site {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-hint {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

.el-checkbox {
  margin-right: 20px;
  margin-bottom: 10px;
}
</style>
