<template>
  <div class="config-payment-withdrawal">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>提现配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="220px" :rules="rules" ref="formRef">
        <el-divider>商家提现配置</el-divider>

        <el-form-item label="商家最低提现金额" prop="merchantMinWithdrawal">
          <el-input-number v-model="form.merchantMinWithdrawal" :min="0" :max="10000" :step="10" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="商家提现手续费" prop="merchantWithdrawalFee">
          <el-input-number v-model="form.merchantWithdrawalFee" :min="0" :max="1000" :step="0.1" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="商家提现到账时间" prop="merchantWithdrawalTime">
          <el-input-number v-model="form.merchantWithdrawalTime" :min="0" :max="72" :step="1" style="width: 200px" />
          <span class="form-unit">小时</span>
        </el-form-item>

        <el-divider>全民团长提现配置</el-divider>

        <el-form-item label="全民团长最低提现金额" prop="promoterMinWithdrawal">
          <el-input-number v-model="form.promoterMinWithdrawal" :min="0" :max="10000" :step="10" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="全民团长提现手续费" prop="promoterWithdrawalFee">
          <el-input-number v-model="form.promoterWithdrawalFee" :min="0" :max="1000" :step="0.1" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="全民团长提现到账时间" prop="promoterWithdrawalTime">
          <el-input-number v-model="form.promoterWithdrawalTime" :min="0" :max="72" :step="1" style="width: 200px" />
          <span class="form-unit">小时</span>
        </el-form-item>

        <el-divider>审核配置</el-divider>

        <el-form-item label="提现审核开关">
          <el-switch v-model="form.withdrawalAudit" />
          <span class="switch-label">{{ form.withdrawalAudit ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="自动审核金额阈值" prop="autoAuditThreshold" v-if="form.withdrawalAudit">
          <el-input-number v-model="form.autoAuditThreshold" :min="0" :max="10000" :step="100" :precision="2" style="width: 200px" />
          <span class="form-unit">元（低于此金额自动审核通过）</span>
        </el-form-item>

        <el-form-item label="提现说明" prop="withdrawalRemark">
          <el-input v-model="form.withdrawalRemark" type="textarea" :rows="3" placeholder="请输入提现说明" style="width: 500px" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="preview-card" shadow="hover">
      <template #header>
        <span>提现示例</span>
      </template>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <span>商家提现示例</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="提现金额">1000.00 元</el-descriptions-item>
              <el-descriptions-item label="手续费">{{ form.merchantWithdrawalFee.toFixed(2) }} 元</el-descriptions-item>
              <el-descriptions-item label="实际到账">{{ (1000 - form.merchantWithdrawalFee).toFixed(2) }} 元</el-descriptions-item>
              <el-descriptions-item label="到账时间">{{ form.merchantWithdrawalTime }} 小时</el-descriptions-item>
              <el-descriptions-item label="审核状态">{{ form.withdrawalAudit ? '需审核' : '自动通过' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <span>团长提现示例</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="提现金额">500.00 元</el-descriptions-item>
              <el-descriptions-item label="手续费">{{ form.promoterWithdrawalFee.toFixed(2) }} 元</el-descriptions-item>
              <el-descriptions-item label="实际到账">{{ (500 - form.promoterWithdrawalFee).toFixed(2) }} 元</el-descriptions-item>
              <el-descriptions-item label="到账时间">{{ form.promoterWithdrawalTime }} 小时</el-descriptions-item>
              <el-descriptions-item label="审核状态">{{ form.withdrawalAudit ? '需审核' : '自动通过' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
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
  merchantMinWithdrawal: 100,
  merchantWithdrawalFee: 2,
  merchantWithdrawalTime: 24,
  promoterMinWithdrawal: 50,
  promoterWithdrawalFee: 1,
  promoterWithdrawalTime: 48,
  withdrawalAudit: true,
  autoAuditThreshold: 500,
  withdrawalRemark: '提现将在1-3个工作日内到账，请耐心等待'
})

const rules = {
  merchantMinWithdrawal: [
    { required: true, message: '请设置商家最低提现金额', trigger: 'change' },
    { type: 'number', min: 0, message: '最低提现金额应大于等于0', trigger: 'change' }
  ],
  merchantWithdrawalFee: [
    { required: true, message: '请设置商家提现手续费', trigger: 'change' },
    { type: 'number', min: 0, message: '提现手续费应大于等于0', trigger: 'change' }
  ],
  merchantWithdrawalTime: [
    { required: true, message: '请设置商家提现到账时间', trigger: 'change' },
    { type: 'number', min: 0, message: '到账时间应大于等于0', trigger: 'change' }
  ],
  promoterMinWithdrawal: [
    { required: true, message: '请设置全民团长最低提现金额', trigger: 'change' },
    { type: 'number', min: 0, message: '最低提现金额应大于等于0', trigger: 'change' }
  ],
  promoterWithdrawalFee: [
    { required: true, message: '请设置全民团长提现手续费', trigger: 'change' },
    { type: 'number', min: 0, message: '提现手续费应大于等于0', trigger: 'change' }
  ],
  promoterWithdrawalTime: [
    { required: true, message: '请设置全民团长提现到账时间', trigger: 'change' },
    { type: 'number', min: 0, message: '到账时间应大于等于0', trigger: 'change' }
  ],
  autoAuditThreshold: [
    { required: true, message: '请设置自动审核金额阈值', trigger: 'change' },
    { type: 'number', min: 0, message: '自动审核金额阈值应大于等于0', trigger: 'change' }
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
.config-payment-withdrawal {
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

.switch-label {
  margin-left: 10px;
  color: #606266;
}
</style>
