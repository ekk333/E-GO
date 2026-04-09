<template>
  <div class="promoter-management-container">
    <el-card>
      <div class="section-header">
        <span>团长准入配置</span>
        <div>
          <el-button type="warning" @click="handleResetConfig" style="margin-right: 10px">重置默认</el-button>
          <el-button type="primary" @click="handleSaveConfig" :loading="loading">保存配置</el-button>
        </div>
      </div>

      <el-form :model="accessConfig" label-width="150px">
        <el-form-item label="招募通道状态">
          <el-switch v-model="accessConfig.recruitEnabled" active-text="开启" inactive-text="关闭" />
        </el-form-item>
        <el-form-item label="申请门槛">
          <el-checkbox-group v-model="accessConfig.qualificationTypes">
            <el-checkbox label="2">实名认证开通</el-checkbox>
            <el-checkbox label="3">消费达标开通</el-checkbox>
            <el-checkbox label="4">成功开团数量达标</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="消费达标金额" v-if="accessConfig.qualificationTypes.includes('3')">
          <el-input-number v-model="accessConfig.minConsumeAmount" :min="0" placeholder="请输入消费达标金额" style="width: 200px" />
          <span style="margin-left: 10px">元</span>
        </el-form-item>
        <el-form-item label="成功开团数量" v-if="accessConfig.qualificationTypes.includes('4')">
          <el-input-number v-model="accessConfig.minGroupCount" :min="0" placeholder="请输入成功开团数量" style="width: 200px" />
          <span style="margin-left: 10px">个</span>
        </el-form-item>
        <el-form-item label="审核方式">
          <el-radio-group v-model="accessConfig.auditType">
            <el-radio :label="1">自动审核</el-radio>
            <el-radio :label="2">人工审核</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="accessConfig.remark" type="textarea" :rows="4" placeholder="请输入备注信息" />
        </el-form-item>
        <el-form-item label="数据同步设置">
          <el-switch v-model="accessConfig.syncWithMiniprogram" active-text="开启" inactive-text="关闭" />
          <div class="form-tip">开启后，配置变更将实时同步到小程序端</div>
        </el-form-item>
      </el-form>
      
      <!-- 配置变更日志 -->
      <div class="log-section">
        <h3>配置变更日志</h3>
        <el-table :data="recentLogs" border style="width: 100%" size="small">
          <el-table-column prop="createTime" label="操作时间" width="180" />
          <el-table-column prop="action" label="操作类型" width="100" />
          <el-table-column prop="content" label="操作内容" />
          <el-table-column prop="operator" label="操作人" width="100" />
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import { useAccessConfig } from '@/composables/useAccessConfig'

const { 
  accessConfig, 
  configLogs, 
  saveAccessConfig, 
  validateConfig, 
  resetConfigToDefault,
  getConfigLogs 
} = useAccessConfig()

const loading = ref(false)

// 最近的配置日志
const recentLogs = computed(() => {
  return getConfigLogs(10)
})

// 保存配置
const handleSaveConfig = async () => {
  // 验证配置
  const validation = validateConfig(accessConfig.value)
  if (!validation.valid) {
    ElMessage.error(validation.message)
    return
  }
  
  try {
    loading.value = true
    
    // 保存配置
    const result = await saveAccessConfig(accessConfig.value)
    
    if (result) {
      ElMessage.success('配置保存成功')
    } else {
      ElMessage.error('配置保存失败')
    }
  } catch (error) {
    ElMessage.error('保存配置时出错')
  } finally {
    loading.value = false
  }
}

// 重置配置到默认值
const handleResetConfig = () => {
  resetConfigToDefault()
  ElMessage.success('配置已重置为默认值')
}

// 组件挂载时初始化
onMounted(() => {
  console.log('团长准入配置页面初始化')
})
</script>

<style lang="scss" scoped>
.promoter-management-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }
  
  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
  }
  
  .log-section {
    margin-top: 30px;
    
    h3 {
      font-size: 14px;
      font-weight: bold;
      margin-bottom: 10px;
      color: #303133;
    }
  }
}
</style>