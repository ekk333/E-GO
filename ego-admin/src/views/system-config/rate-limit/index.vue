<template>
  <div class="system-config-rate-limit">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>接口限流配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="220px" :rules="rules" ref="formRef">
        <el-divider>全局限流配置</el-divider>

        <el-form-item label="启用接口限流">
          <el-switch v-model="form.enabled" />
          <span class="switch-label">{{ form.enabled ? '启用' : '禁用' }}</span>
        </el-form-item>

        <template v-if="form.enabled">
          <el-form-item label="全局限流策略" prop="globalStrategy">
            <el-select v-model="form.globalStrategy" style="width: 300px">
              <el-option label="令牌桶算法" value="tokenBucket" />
              <el-option label="漏桶算法" value="leakyBucket" />
              <el-option label="滑动窗口" value="slidingWindow" />
              <el-option label="固定窗口" value="fixedWindow" />
            </el-select>
          </el-form-item>

          <el-form-item label="全局限流阈值" prop="globalThreshold">
            <el-input-number v-model="form.globalThreshold" :min="1" :max="10000" style="width: 200px" />
            <span class="form-unit">次/秒</span>
          </el-form-item>

          <el-divider>接口级别限流</el-divider>

          <el-form-item label="商品接口限流" prop="productApiLimit">
            <el-input-number v-model="form.productApiLimit" :min="1" :max="1000" style="width: 200px" />
            <span class="form-unit">次/秒</span>
          </el-form-item>

          <el-form-item label="订单接口限流" prop="orderApiLimit">
            <el-input-number v-model="form.orderApiLimit" :min="1" :max="1000" style="width: 200px" />
            <span class="form-unit">次/秒</span>
          </el-form-item>

          <el-form-item label="用户接口限流" prop="userApiLimit">
            <el-input-number v-model="form.userApiLimit" :min="1" :max="1000" style="width: 200px" />
            <span class="form-unit">次/秒</span>
          </el-form-item>

          <el-form-item label="支付接口限流" prop="paymentApiLimit">
            <el-input-number v-model="form.paymentApiLimit" :min="1" :max="1000" style="width: 200px" />
            <span class="form-unit">次/秒</span>
          </el-form-item>

          <el-divider>恶意行为防护</el-divider>

          <el-form-item label="防恶意刷接口">
            <el-switch v-model="form.antiMaliciousEnabled" />
            <span class="switch-label">{{ form.antiMaliciousEnabled ? '启用' : '禁用' }}</span>
          </el-form-item>

          <template v-if="form.antiMaliciousEnabled">
            <el-form-item label="IP黑名单阈值" prop="ipBlacklistThreshold">
              <el-input-number v-model="form.ipBlacklistThreshold" :min="1" :max="1000" style="width: 200px" />
              <span class="form-unit">次/分钟（超过此阈值自动加入黑名单）</span>
            </el-form-item>

            <el-form-item label="IP黑名单时长" prop="ipBlacklistDuration">
              <el-input-number v-model="form.ipBlacklistDuration" :min="1" :max="1440" style="width: 200px" />
              <span class="form-unit">分钟</span>
            </el-form-item>

            <el-form-item label="用户黑名单阈值" prop="userBlacklistThreshold">
              <el-input-number v-model="form.userBlacklistThreshold" :min="1" :max="1000" style="width: 200px" />
              <span class="form-unit">次/分钟</span>
            </el-form-item>

            <el-form-item label="用户黑名单时长" prop="userBlacklistDuration">
              <el-input-number v-model="form.userBlacklistDuration" :min="1" :max="1440" style="width: 200px" />
              <span class="form-unit">分钟</span>
            </el-form-item>
          </template>

          <el-divider>推广刷单防护</el-divider>

          <el-form-item label="防推广刷单">
            <el-switch v-model="form.antiPromotionFraudEnabled" />
            <span class="switch-label">{{ form.antiPromotionFraudEnabled ? '启用' : '禁用' }}</span>
          </el-form-item>

          <template v-if="form.antiPromotionFraudEnabled">
            <el-form-item label="推广订单频率限制" prop="promotionOrderFrequency">
              <el-input-number v-model="form.promotionOrderFrequency" :min="1" :max="100" style="width: 200px" />
              <span class="form-unit">单/小时</span>
            </el-form-item>

            <el-form-item label="推广订单金额限制" prop="promotionOrderAmountLimit">
              <el-input-number v-model="form.promotionOrderAmountLimit" :min="1" :max="10000" style="width: 200px" />
              <span class="form-unit">元</span>
            </el-form-item>

            <el-form-item label="推广转化率阈值" prop="promotionConversionThreshold">
              <el-input-number v-model="form.promotionConversionThreshold" :min="0" :max="100" :precision="2" style="width: 200px" />
              <span class="form-unit">%</span>
            </el-form-item>

            <el-form-item label="异常推广检测规则" prop="promotionFraudRules">
              <el-checkbox-group v-model="form.promotionFraudRules">
                <el-checkbox label="sameDeviceMultipleAccounts">同一设备多账号</el-checkbox>
                <el-checkbox label="sameIPMultipleOrders">同一IP多订单</el-checkbox>
                <el-checkbox label="shortTimeMultipleOrders">短时间内多订单</el-checkbox>
                <el-checkbox label="abnormalOrderAmount">异常订单金额</el-checkbox>
                <el-checkbox label="suspiciousUserBehavior">可疑用户行为</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </template>
        </template>
      </el-form>
    </el-card>

    <el-card class="stats-card" shadow="hover" v-if="form.enabled">
      <template #header>
        <span>限流统计（今日）</span>
      </template>

      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="拦截请求总数" :value="rateLimitStats.blockedRequests" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="IP黑名单数量" :value="rateLimitStats.ipBlacklistCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="用户黑名单数量" :value="rateLimitStats.userBlacklistCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="异常推广拦截" :value="rateLimitStats.promotionFraudCount" />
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
  enabled: true,
  globalStrategy: 'tokenBucket',
  globalThreshold: 1000,
  productApiLimit: 100,
  orderApiLimit: 50,
  userApiLimit: 200,
  paymentApiLimit: 30,
  antiMaliciousEnabled: true,
  ipBlacklistThreshold: 100,
  ipBlacklistDuration: 60,
  userBlacklistThreshold: 50,
  userBlacklistDuration: 30,
  antiPromotionFraudEnabled: true,
  promotionOrderFrequency: 10,
  promotionOrderAmountLimit: 1000,
  promotionConversionThreshold: 80,
  promotionFraudRules: [
    'sameDeviceMultipleAccounts',
    'sameIPMultipleOrders',
    'shortTimeMultipleOrders',
    'abnormalOrderAmount',
    'suspiciousUserBehavior'
  ]
})

const rateLimitStats = reactive({
  blockedRequests: 1256,
  ipBlacklistCount: 45,
  userBlacklistCount: 23,
  promotionFraudCount: 12
})

const rules = {
  globalStrategy: [
    { required: true, message: '请选择全局限流策略', trigger: 'change' }
  ],
  globalThreshold: [
    { required: true, message: '请设置全局限流阈值', trigger: 'change' }
  ],
  productApiLimit: [
    { required: true, message: '请设置商品接口限流', trigger: 'change' }
  ],
  orderApiLimit: [
    { required: true, message: '请设置订单接口限流', trigger: 'change' }
  ],
  userApiLimit: [
    { required: true, message: '请设置用户接口限流', trigger: 'change' }
  ],
  paymentApiLimit: [
    { required: true, message: '请设置支付接口限流', trigger: 'change' }
  ],
  ipBlacklistThreshold: [
    { required: true, message: '请设置IP黑名单阈值', trigger: 'change' }
  ],
  ipBlacklistDuration: [
    { required: true, message: '请设置IP黑名单时长', trigger: 'change' }
  ],
  userBlacklistThreshold: [
    { required: true, message: '请设置用户黑名单阈值', trigger: 'change' }
  ],
  userBlacklistDuration: [
    { required: true, message: '请设置用户黑名单时长', trigger: 'change' }
  ],
  promotionOrderFrequency: [
    { required: true, message: '请设置推广订单频率限制', trigger: 'change' }
  ],
  promotionOrderAmountLimit: [
    { required: true, message: '请设置推广订单金额限制', trigger: 'change' }
  ],
  promotionConversionThreshold: [
    { required: true, message: '请设置推广转化率阈值', trigger: 'change' }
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
.system-config-rate-limit {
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
