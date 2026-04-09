<template>
  <div class="config-payment-commission">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>分账规则配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="220px" :rules="rules" ref="formRef">
        <el-divider>佣金比例配置</el-divider>

        <el-form-item label="平台佣金比例" prop="platformCommission">
          <el-input-number v-model="form.platformCommission" :min="0" :max="100" :step="0.1" :precision="2" style="width: 200px" />
          <span class="form-unit">%</span>
        </el-form-item>

        <el-form-item label="商家分佣比例" prop="merchantCommission">
          <el-input-number v-model="form.merchantCommission" :min="0" :max="100" :step="0.1" :precision="2" style="width: 200px" />
          <span class="form-unit">%</span>
        </el-form-item>

        <el-form-item label="全民团长推广佣金比例" prop="promoterCommission">
          <el-input-number v-model="form.promoterCommission" :min="0" :max="100" :step="0.1" :precision="2" style="width: 200px" />
          <span class="form-unit">%</span>
        </el-form-item>

        <el-alert
          title="佣金比例说明"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        >
          <template #default>
            平台佣金比例 + 商家分佣比例 + 全民团长推广佣金比例 = 100%
          </template>
        </el-alert>

        <el-divider>手续费配置</el-divider>

        <el-form-item label="手续费计算方式" prop="feeType">
          <el-radio-group v-model="form.feeType">
            <el-radio label="percentage">按订单金额</el-radio>
            <el-radio label="fixed">固定金额</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="form.feeType === 'percentage'" label="手续费比例" prop="feePercentage">
          <el-input-number v-model="form.feePercentage" :min="0" :max="100" :step="0.1" :precision="2" style="width: 200px" />
          <span class="form-unit">%</span>
        </el-form-item>

        <el-form-item v-else label="固定手续费" prop="feeFixed">
          <el-input-number v-model="form.feeFixed" :min="0" :max="10000" :step="0.01" :precision="2" style="width: 200px" />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-divider>结算周期配置</el-divider>

        <el-form-item label="分账结算周期" prop="settlementCycle">
          <el-select v-model="form.settlementCycle" style="width: 200px">
            <el-option label="T+1（次日结算）" value="T1" />
            <el-option label="T+7（7日后结算）" value="T7" />
          </el-select>
        </el-form-item>

        <el-form-item label="自动分账">
          <el-switch v-model="form.autoSettlement" />
          <span class="switch-label">{{ form.autoSettlement ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="分账备注" prop="settlementRemark">
          <el-input v-model="form.settlementRemark" type="textarea" :rows="3" placeholder="请输入分账备注" style="width: 500px" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="preview-card" shadow="hover">
      <template #header>
        <span>分账预览（示例）</span>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单金额">100.00 元</el-descriptions-item>
        <el-descriptions-item label="手续费">{{ form.feeType === 'percentage' ? (100 * form.feePercentage / 100).toFixed(2) : form.feeFixed.toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="平台佣金">{{ (100 * form.platformCommission / 100).toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="商家分佣">{{ (100 * form.merchantCommission / 100).toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="团长佣金">{{ (100 * form.promoterCommission / 100).toFixed(2) }} 元</el-descriptions-item>
        <el-descriptions-item label="结算周期">{{ form.settlementCycle === 'T1' ? 'T+1' : 'T+7' }}</el-descriptions-item>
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
  platformCommission: 10,
  merchantCommission: 80,
  promoterCommission: 10,
  feeType: 'percentage',
  feePercentage: 0.6,
  feeFixed: 0,
  settlementCycle: 'T1',
  autoSettlement: true,
  settlementRemark: '平台自动分账，请及时查收'
})

const rules = {
  platformCommission: [
    { required: true, message: '请设置平台佣金比例', trigger: 'change' },
    { type: 'number', min: 0, max: 100, message: '佣金比例应在0-100之间', trigger: 'change' }
  ],
  merchantCommission: [
    { required: true, message: '请设置商家分佣比例', trigger: 'change' },
    { type: 'number', min: 0, max: 100, message: '佣金比例应在0-100之间', trigger: 'change' }
  ],
  promoterCommission: [
    { required: true, message: '请设置全民团长推广佣金比例', trigger: 'change' },
    { type: 'number', min: 0, max: 100, message: '佣金比例应在0-100之间', trigger: 'change' }
  ],
  feeType: [
    { required: true, message: '请选择手续费计算方式', trigger: 'change' }
  ],
  feePercentage: [
    { required: true, message: '请设置手续费比例', trigger: 'change' },
    { type: 'number', min: 0, max: 100, message: '手续费比例应在0-100之间', trigger: 'change' }
  ],
  feeFixed: [
    { required: true, message: '请设置固定手续费', trigger: 'change' },
    { type: 'number', min: 0, message: '固定手续费应大于等于0', trigger: 'change' }
  ],
  settlementCycle: [
    { required: true, message: '请选择分账结算周期', trigger: 'change' }
  ]
}

const saveConfig = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const total = form.platformCommission + form.merchantCommission + form.promoterCommission
    if (Math.abs(total - 100) > 0.01) {
      ElMessage.warning('佣金比例总和应为100%')
      return
    }
    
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
.config-payment-commission {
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
