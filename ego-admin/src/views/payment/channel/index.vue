<template>
  <div class="config-payment-channel">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>支付渠道接入</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="200px" :rules="rules" ref="formRef">
        <el-form-item label="微信支付">
          <el-switch v-model="form.wechatPay.enabled" />
          <span class="switch-label">{{ form.wechatPay.enabled ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-collapse v-if="form.wechatPay.enabled">
          <el-collapse-item title="微信支付配置" name="wechat">
            <el-form-item label="商户号" prop="wechatPay.mchId">
              <el-input v-model="form.wechatPay.mchId" placeholder="请输入微信支付商户号" style="width: 400px" />
            </el-form-item>

            <el-form-item label="API密钥" prop="wechatPay.apiKey">
              <el-input v-model="form.wechatPay.apiKey" type="password" placeholder="请输入API密钥" style="width: 400px" show-password />
            </el-form-item>

            <el-form-item label="证书上传" prop="wechatPay.certPath">
              <el-upload
                class="cert-uploader"
                action="#"
                :show-file-list="true"
                :on-change="handleCertUpload"
                :before-upload="beforeCertUpload"
                :file-list="certFileList"
              >
                <el-button type="primary">上传证书</el-button>
              </el-upload>
              <div class="upload-tip">支持 PEM/KEY 格式的证书，大小不超过 1MB</div>
            </el-form-item>
          </el-collapse-item>
        </el-collapse>

        <el-divider>支付设置</el-divider>

        <el-form-item label="支付超时时间" prop="paymentTimeout">
          <el-input-number v-model="form.paymentTimeout" :min="5" :max="60" style="width: 200px" />
          <span class="form-unit">分钟</span>
        </el-form-item>

        <el-form-item label="支付回调地址" prop="callbackUrl">
          <el-input v-model="form.callbackUrl" placeholder="请输入支付回调地址" style="width: 400px" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="list-card" shadow="hover">
      <template #header>
        <span>已配置支付渠道</span>
      </template>

      <el-table :data="channelList" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="channel" label="支付渠道" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'danger'">
              {{ row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="mchId" label="商户号" min-width="150" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link :type="row.status ? 'danger' : 'success'" @click="handleToggleStatus(row)">
              {{ row.status ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const formRef = ref()
const loading = ref(false)
const certFileList = ref<any[]>([])

const form = reactive({
  wechatPay: {
    enabled: true,
    mchId: '1234567890',
    apiKey: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    certPath: ''
  },
  paymentTimeout: 15,
  callbackUrl: 'https://api.example.com/payment/callback'
})

const channelList = ref([
  {
    id: 1,
    channel: '微信支付',
    status: true,
    mchId: '1234567890',
    createTime: '2026-01-01 10:00:00'
  },
  {
    id: 2,
    channel: '支付宝',
    status: false,
    mchId: '2088123456789012',
    createTime: '2026-01-02 14:30:00'
  }
])

const rules = {
  'wechatPay.mchId': [
    { required: true, message: '请输入微信支付商户号', trigger: 'blur' }
  ],
  'wechatPay.apiKey': [
    { required: true, message: '请输入API密钥', trigger: 'blur' }
  ],
  paymentTimeout: [
    { required: true, message: '请设置支付超时时间', trigger: 'change' }
  ],
  callbackUrl: [
    { required: true, message: '请输入支付回调地址', trigger: 'blur' }
  ]
}

const handleCertUpload = (file: any) => {
  form.wechatPay.certPath = file.name
  return false
}

const beforeCertUpload = (file: any) => {
  const isPem = file.name.endsWith('.pem') || file.name.endsWith('.key')
  const isLt1M = file.size / 1024 / 1024 < 1

  if (!isPem) {
    ElMessage.error('只支持 PEM/KEY 格式的证书')
  }
  if (!isLt1M) {
    ElMessage.error('证书大小不能超过 1MB')
  }
  return isPem && isLt1M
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

const handleEdit = (row: any) => {
  ElMessage.info('编辑功能开发中')
}

const handleToggleStatus = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要${row.status ? '禁用' : '启用'}该支付渠道吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: row.status ? 'warning' : 'success'
      }
    )
    
    row.status = !row.status
    ElMessage.success(`${row.status ? '启用' : '禁用'}成功`)
  } catch (error) {
  }
}

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style scoped>
.config-payment-channel {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.list-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-unit {
  margin-left: 10px;
  color: #909399;
}

.switch-label {
  margin-left: 10px;
  color: #606266;
}

.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
</style>
