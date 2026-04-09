<template>
  <div class="config-info">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>信息配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="180px" :rules="rules" ref="formRef">
        <el-form-item label="平台名称" prop="platformName">
          <el-input v-model="form.platformName" placeholder="请输入平台名称" style="width: 400px" />
        </el-form-item>

        <el-form-item label="平台LOGO" prop="logoUrl">
          <el-upload
            class="logo-uploader"
            action="#"
            :show-file-list="false"
            :on-change="handleLogoUpload"
            :before-upload="beforeLogoUpload"
          >
            <img v-if="form.logoUrl" :src="form.logoUrl" class="logo" />
            <el-icon v-else class="logo-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">支持 JPG/PNG 格式，大小不超过 2MB</div>
        </el-form-item>

        <el-form-item label="版权信息" prop="copyright">
          <el-input v-model="form.copyright" placeholder="请输入版权信息" style="width: 400px" />
        </el-form-item>

        <el-form-item label="客服电话" prop="servicePhone">
          <el-input v-model="form.servicePhone" placeholder="请输入客服电话" style="width: 400px" />
        </el-form-item>

        <el-form-item label="在线客服链接" prop="serviceLink">
          <el-input v-model="form.serviceLink" placeholder="请输入在线客服链接" style="width: 400px" />
        </el-form-item>

        <el-divider>协议配置</el-divider>

        <el-form-item label="隐私政策" prop="privacyPolicy">
          <el-input v-model="form.privacyPolicy" type="textarea" :rows="6" placeholder="请输入隐私政策内容" style="width: 600px" />
        </el-form-item>

        <el-form-item label="用户协议" prop="userAgreement">
          <el-input v-model="form.userAgreement" type="textarea" :rows="6" placeholder="请输入用户协议内容" style="width: 600px" />
        </el-form-item>

        <el-form-item label="全民团长服务协议" prop="promoterAgreement">
          <el-input v-model="form.promoterAgreement" type="textarea" :rows="6" placeholder="请输入全民团长服务协议内容" style="width: 600px" />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const formRef = ref()
const loading = ref(false)

const form = reactive({
  platformName: '易购社区小店平台',
  logoUrl: '',
  copyright: '© 2026 易购社区小店平台 版权所有',
  servicePhone: '400-123-4567',
  serviceLink: 'https://service.example.com',
  privacyPolicy: '本平台尊重并保护用户隐私...\n\n1. 信息收集\n我们收集的信息包括...\n\n2. 信息使用\n我们使用收集的信息用于...\n\n3. 信息保护\n我们采取严格的安全措施保护您的信息...',
  userAgreement: '欢迎使用易购社区小店平台服务...\n\n1. 服务条款\n使用本平台服务即表示您同意...\n\n2. 用户责任\n您承诺...\n\n3. 平台权利\n本平台有权...',
  promoterAgreement: '全民团长服务协议...\n\n1. 服务内容\n全民团长服务包括...\n\n2. 权利与义务\n团长享有以下权利...\n\n3. 收益结算\n佣金结算规则为...'
})

const rules = {
  platformName: [
    { required: true, message: '请输入平台名称', trigger: 'blur' }
  ],
  copyright: [
    { required: true, message: '请输入版权信息', trigger: 'blur' }
  ],
  servicePhone: [
    { required: true, message: '请输入客服电话', trigger: 'blur' }
  ],
  privacyPolicy: [
    { required: true, message: '请输入隐私政策内容', trigger: 'blur' }
  ],
  userAgreement: [
    { required: true, message: '请输入用户协议内容', trigger: 'blur' }
  ],
  promoterAgreement: [
    { required: true, message: '请输入全民团长服务协议内容', trigger: 'blur' }
  ]
}

const handleLogoUpload = (file: any) => {
  form.logoUrl = URL.createObjectURL(file.raw)
  return false
}

const beforeLogoUpload = (file: any) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJpgOrPng) {
    ElMessage.error('只支持 JPG/PNG 格式的图片')
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
  }
  return isJpgOrPng && isLt2M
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

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style scoped>
.config-info {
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

.logo-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 178px;
  height: 178px;
}

.logo-uploader:hover {
  border-color: #409eff;
}

.logo-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.logo {
  width: 178px;
  height: 178px;
  display: block;
  object-fit: contain;
}

.upload-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
</style>
