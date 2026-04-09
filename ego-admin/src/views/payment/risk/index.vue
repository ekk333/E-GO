<template>
  <div class="config-payment-risk">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>资金风控</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="220px" :rules="rules" ref="formRef">
        <el-divider>提现风控</el-divider>

        <el-form-item label="单日提现额度" prop="dailyWithdrawalLimit">
          <el-input-number v-model="form.dailyWithdrawalLimit" :min="0" :max="1000000" :step="1000" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="单笔提现上限" prop="singleWithdrawalLimit">
          <el-input-number v-model="form.singleWithdrawalLimit" :min="0" :max="100000" :step="100" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="提现频率限制" prop="withdrawalFrequencyLimit">
          <el-input-number v-model="form.withdrawalFrequencyLimit" :min="1" :max="10" :step="1" style="width: 200px" />
          <span class="form-unit">次/天</span>
        </el-form-item>

        <el-divider>订单风控</el-divider>

        <el-form-item label="订单金额上限" prop="orderAmountLimit">
          <el-input-number v-model="form.orderAmountLimit" :min="0" :max="100000" :step="100" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="异常交易预警">
          <el-switch v-model="form.abnormalTransactionAlert" />
          <span class="switch-label">{{ form.abnormalTransactionAlert ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="异常交易阈值" prop="abnormalTransactionThreshold" v-if="form.abnormalTransactionAlert">
          <el-input-number v-model="form.abnormalTransactionThreshold" :min="0" :max="100000" :step="100" :precision="2" style="width: 200px" />
          <span class="form-unit">元（单笔订单超过此金额触发预警）</span>
        </el-form-item>

        <el-divider>团长推广风控</el-divider>

        <el-form-item label="团长恶意推广风控">
          <el-switch v-model="form.promoterRiskEnabled" />
          <span class="switch-label">{{ form.promoterRiskEnabled ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="风控规则" prop="promoterRiskRules" v-if="form.promoterRiskEnabled">
          <el-checkbox-group v-model="form.promoterRiskRules">
            <el-checkbox label="sameDeviceMultipleAccounts">同一设备多个账号</el-checkbox>
            <el-checkbox label="shortTimeMultipleOrders">短时间内多笔订单</el-checkbox>
            <el-checkbox label="suspiciousIPAddresses">可疑IP地址</el-checkbox>
            <el-checkbox label="abnormalGeographicLocation">异常地理位置</el-checkbox>
            <el-checkbox label="highFrequencyOperations">高频操作行为</el-checkbox>
            <el-checkbox label="abnormalConversionRate">异常转化率</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="短时间订单阈值" prop="shortTimeOrderThreshold" v-if="form.promoterRiskEnabled && form.promoterRiskRules.includes('shortTimeMultipleOrders')">
          <el-input-number v-model="form.shortTimeOrderThreshold" :min="1" :max="100" :step="1" style="width: 200px" />
          <span class="form-unit">笔/分钟</span>
        </el-form-item>

        <el-divider>风控处理</el-divider>

        <el-form-item label="风控处理方式" prop="riskHandlingMethod">
          <el-select v-model="form.riskHandlingMethod" style="width: 300px">
            <el-option label="自动拦截并通知管理员" value="autoBlock" />
            <el-option label="人工审核" value="manualReview" />
            <el-option label="仅记录日志" value="logOnly" />
          </el-select>
        </el-form-item>

        <el-form-item label="风控通知方式" prop="riskNotificationMethod">
          <el-checkbox-group v-model="form.riskNotificationMethod">
            <el-checkbox label="sms">短信通知</el-checkbox>
            <el-checkbox label="email">邮件通知</el-checkbox>
            <el-checkbox label="system">系统消息</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="风控通知接收人" prop="riskNotificationReceivers">
          <el-input v-model="form.riskNotificationReceivers" placeholder="多个接收人用逗号分隔" style="width: 400px" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="stats-card" shadow="hover">
      <template #header>
        <span>风控统计（今日）</span>
      </template>

      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="异常交易预警" :value="12" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="拦截订单" :value="3" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="风控审核" :value="5" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="团长风控" :value="8" />
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const loading = ref(false)

const form = reactive({
  dailyWithdrawalLimit: 50000,
  singleWithdrawalLimit: 10000,
  withdrawalFrequencyLimit: 3,
  orderAmountLimit: 10000,
  abnormalTransactionAlert: true,
  abnormalTransactionThreshold: 5000,
  promoterRiskEnabled: true,
  promoterRiskRules: [
    'sameDeviceMultipleAccounts',
    'shortTimeMultipleOrders',
    'suspiciousIPAddresses',
    'abnormalGeographicLocation',
    'highFrequencyOperations',
    'abnormalConversionRate'
  ],
  shortTimeOrderThreshold: 5,
  riskHandlingMethod: 'autoBlock',
  riskNotificationMethod: ['sms', 'email', 'system'],
  riskNotificationReceivers: 'admin@example.com, risk@example.com'
})

const rules = {
  dailyWithdrawalLimit: [
    { required: true, message: '请设置单日提现额度', trigger: 'change' },
    { type: 'number', min: 0, message: '单日提现额度应大于等于0', trigger: 'change' }
  ],
  singleWithdrawalLimit: [
    { required: true, message: '请设置单笔提现上限', trigger: 'change' },
    { type: 'number', min: 0, message: '单笔提现上限应大于等于0', trigger: 'change' }
  ],
  withdrawalFrequencyLimit: [
    { required: true, message: '请设置提现频率限制', trigger: 'change' },
    { type: 'number', min: 1, message: '提现频率限制应大于等于1', trigger: 'change' }
  ],
  orderAmountLimit: [
    { required: true, message: '请设置订单金额上限', trigger: 'change' },
    { type: 'number', min: 0, message: '订单金额上限应大于等于0', trigger: 'change' }
  ],
  abnormalTransactionThreshold: [
    { required: true, message: '请设置异常交易阈值', trigger: 'change' },
    { type: 'number', min: 0, message: '异常交易阈值应大于等于0', trigger: 'change' }
  ],
  shortTimeOrderThreshold: [
    { required: true, message: '请设置短时间订单阈值', trigger: 'change' },
    { type: 'number', min: 1, message: '短时间订单阈值应大于等于1', trigger: 'change' }
  ],
  riskHandlingMethod: [
    { required: true, message: '请选择风控处理方式', trigger: 'change' }
  ],
  riskNotificationMethod: [
    { required: true, message: '请选择风控通知方式', trigger: 'change' }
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
.config-payment-risk {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.stats-card {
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

.el-checkbox {
  margin-right: 20px;
  margin-bottom: 10px;
}
</style>
