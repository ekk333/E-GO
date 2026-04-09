<template>
  <div class="system-config-upload">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>上传配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="200px" :rules="rules" ref="formRef">
        <el-divider>图片上传配置</el-divider>

        <el-form-item label="图片最大大小" prop="imageMaxSize">
          <el-input-number v-model="form.imageMaxSize" :min="1" :max="50" style="width: 200px" />
          <span class="form-unit">MB</span>
        </el-form-item>

        <el-form-item label="图片格式" prop="imageFormats">
          <el-select v-model="form.imageFormats" multiple placeholder="请选择图片格式" style="width: 400px">
            <el-option label="JPG" value="jpg" />
            <el-option label="JPEG" value="jpeg" />
            <el-option label="PNG" value="png" />
            <el-option label="GIF" value="gif" />
            <el-option label="WEBP" value="webp" />
            <el-option label="BMP" value="bmp" />
          </el-select>
        </el-form-item>

        <el-form-item label="图片存储路径" prop="imageStoragePath">
          <el-input v-model="form.imageStoragePath" placeholder="请输入图片存储路径" style="width: 400px" />
        </el-form-item>

        <el-divider>视频上传配置</el-divider>

        <el-form-item label="视频最大大小" prop="videoMaxSize">
          <el-input-number v-model="form.videoMaxSize" :min="1" :max="500" style="width: 200px" />
          <span class="form-unit">MB</span>
        </el-form-item>

        <el-form-item label="视频格式" prop="videoFormats">
          <el-select v-model="form.videoFormats" multiple placeholder="请选择视频格式" style="width: 400px">
            <el-option label="MP4" value="mp4" />
            <el-option label="AVI" value="avi" />
            <el-option label="MOV" value="mov" />
            <el-option label="WMV" value="wmv" />
            <el-option label="FLV" value="flv" />
            <el-option label="MKV" value="mkv" />
          </el-select>
        </el-form-item>

        <el-form-item label="视频存储路径" prop="videoStoragePath">
          <el-input v-model="form.videoStoragePath" placeholder="请输入视频存储路径" style="width: 400px" />
        </el-form-item>

        <el-divider>云存储配置</el-divider>

        <el-form-item label="云存储服务商" prop="cloudProvider">
          <el-radio-group v-model="form.cloudProvider">
            <el-radio label="aliyun">阿里云OSS</el-radio>
            <el-radio label="tencent">腾讯云COS</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="Access Key ID" prop="cloudAccessKey">
          <el-input v-model="form.cloudAccessKey" placeholder="请输入Access Key ID" style="width: 400px" />
        </el-form-item>

        <el-form-item label="Access Key Secret" prop="cloudAccessSecret">
          <el-input v-model="form.cloudAccessSecret" type="password" placeholder="请输入Access Key Secret" style="width: 400px" show-password />
        </el-form-item>

        <el-form-item label="Bucket名称" prop="cloudBucket">
          <el-input v-model="form.cloudBucket" placeholder="请输入Bucket名称" style="width: 400px" />
        </el-form-item>

        <el-form-item label="地域节点" prop="cloudRegion">
          <el-input v-model="form.cloudRegion" placeholder="请输入地域节点，如：oss-cn-hangzhou" style="width: 400px" />
        </el-form-item>

        <el-form-item label="自定义域名" prop="cloudDomain">
          <el-input v-model="form.cloudDomain" placeholder="请输入自定义域名（可选）" style="width: 400px" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="preview-card" shadow="hover">
      <template #header>
        <span>配置预览</span>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="图片最大大小">{{ form.imageMaxSize }} MB</el-descriptions-item>
        <el-descriptions-item label="视频最大大小">{{ form.videoMaxSize }} MB</el-descriptions-item>
        <el-descriptions-item label="图片格式">{{ form.imageFormats.join(', ') }}</el-descriptions-item>
        <el-descriptions-item label="视频格式">{{ form.videoFormats.join(', ') }}</el-descriptions-item>
        <el-descriptions-item label="云存储服务商">{{ form.cloudProvider === 'aliyun' ? '阿里云OSS' : '腾讯云COS' }}</el-descriptions-item>
        <el-descriptions-item label="Bucket名称">{{ form.cloudBucket }}</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const loading = ref(false)

const form = reactive({
  imageMaxSize: 5,
  imageFormats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  imageStoragePath: '/uploads/images',
  videoMaxSize: 100,
  videoFormats: ['mp4', 'avi', 'mov'],
  videoStoragePath: '/uploads/videos',
  cloudProvider: 'aliyun',
  cloudAccessKey: 'your_access_key_id',
  cloudAccessSecret: 'your_access_key_secret',
  cloudBucket: 'ego-bucket',
  cloudRegion: 'oss-cn-hangzhou',
  cloudDomain: 'https://cdn.example.com'
})

const rules = {
  imageMaxSize: [
    { required: true, message: '请设置图片最大大小', trigger: 'change' }
  ],
  imageFormats: [
    { required: true, message: '请选择图片格式', trigger: 'change' }
  ],
  imageStoragePath: [
    { required: true, message: '请输入图片存储路径', trigger: 'blur' }
  ],
  videoMaxSize: [
    { required: true, message: '请设置视频最大大小', trigger: 'change' }
  ],
  videoFormats: [
    { required: true, message: '请选择视频格式', trigger: 'change' }
  ],
  videoStoragePath: [
    { required: true, message: '请输入视频存储路径', trigger: 'blur' }
  ],
  cloudProvider: [
    { required: true, message: '请选择云存储服务商', trigger: 'change' }
  ]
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
.system-config-upload {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.preview-card {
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
</style>
