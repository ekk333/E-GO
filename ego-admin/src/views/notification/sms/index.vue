<template>
  <div class="notification-sms">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>短信模板配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="180px" :rules="rules" ref="formRef">
        <el-divider>短信服务商配置</el-divider>

        <el-form-item label="短信服务商" prop="smsServiceProvider">
          <el-select v-model="form.smsServiceProvider" style="width: 300px">
            <el-option label="阿里云短信" value="aliyun" />
            <el-option label="腾讯云短信" value="tencent" />
            <el-option label="华为云短信" value="huawei" />
          </el-select>
        </el-form-item>

        <el-form-item label="短信签名" prop="smsSignature">
          <el-input v-model="form.smsSignature" placeholder="请输入短信签名" style="width: 300px" />
        </el-form-item>

        <el-form-item label="API Key" prop="apiKey">
          <el-input v-model="form.apiKey" placeholder="请输入API Key" style="width: 400px" />
        </el-form-item>

        <el-form-item label="API Secret" prop="apiSecret">
          <el-input v-model="form.apiSecret" type="password" placeholder="请输入API Secret" style="width: 400px" show-password />
        </el-form-item>

        <el-divider>短信模板配置</el-divider>

        <el-form-item label="入驻审核通知" prop="templates.merchantAudit">
          <el-input v-model="form.templates.merchantAudit" type="textarea" :rows="3" placeholder="请输入入驻审核通知模板" style="width: 600px" />
          <div class="template-hint">可用变量: {merchantName} - 商家名称, {auditResult} - 审核结果, {reason} - 审核原因</div>
        </el-form-item>

        <el-form-item label="订单通知" prop="templates.order">
          <el-input v-model="form.templates.order" type="textarea" :rows="3" placeholder="请输入订单通知模板" style="width: 600px" />
          <div class="template-hint">可用变量: {orderNo} - 订单号, {amount} - 订单金额, {status} - 订单状态</div>
        </el-form-item>

        <el-form-item label="提现通知" prop="templates.withdrawal">
          <el-input v-model="form.templates.withdrawal" type="textarea" :rows="3" placeholder="请输入提现通知模板" style="width: 600px" />
          <div class="template-hint">可用变量: {amount} - 提现金额, {status} - 提现状态, {time} - 到账时间</div>
        </el-form-item>

        <el-form-item label="到期提醒" prop="templates.expire">
          <el-input v-model="form.templates.expire" type="textarea" :rows="3" placeholder="请输入到期提醒模板" style="width: 600px" />
          <div class="template-hint">可用变量: {serviceName} - 服务名称, {expireTime} - 到期时间</div>
        </el-form-item>

        <el-form-item label="团长升级" prop="templates.promoterUpgrade">
          <el-input v-model="form.templates.promoterUpgrade" type="textarea" :rows="3" placeholder="请输入团长升级模板" style="width: 600px" />
          <div class="template-hint">可用变量: {promoterName} - 团长名称, {newLevel} - 新等级</div>
        </el-form-item>

        <el-form-item label="佣金到账" prop="templates.commission">
          <el-input v-model="form.templates.commission" type="textarea" :rows="3" placeholder="请输入佣金到账模板" style="width: 600px" />
          <div class="template-hint">可用变量: {amount} - 佣金金额, {orderNo} - 订单号</div>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="test-card" shadow="hover">
      <template #header>
        <span>短信发送测试</span>
      </template>

      <el-form :model="testForm" label-width="120px" ref="testFormRef">
        <el-form-item label="测试手机号" prop="phone">
          <el-input v-model="testForm.phone" placeholder="请输入测试手机号" style="width: 300px" />
        </el-form-item>

        <el-form-item label="测试模板" prop="template">
          <el-select v-model="testForm.template" style="width: 300px">
            <el-option label="入驻审核通知" value="merchantAudit" />
            <el-option label="订单通知" value="order" />
            <el-option label="提现通知" value="withdrawal" />
            <el-option label="到期提醒" value="expire" />
            <el-option label="团长升级" value="promoterUpgrade" />
            <el-option label="佣金到账" value="commission" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="sendTestSms" :loading="testLoading">发送测试短信</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const testFormRef = ref()
const loading = ref(false)
const testLoading = ref(false)

const form = reactive({
  smsServiceProvider: 'aliyun',
  smsSignature: '易购社区小店平台',
  apiKey: 'your_api_key_here',
  apiSecret: 'your_api_secret_here',
  templates: {
    merchantAudit: '【易购社区小店平台】尊敬的{merchantName}，您的入驻申请已{auditResult}。{reason}。如有疑问请联系客服。',
    order: '【易购社区小店平台】您的订单{orderNo}已{status}，订单金额{amount}元。感谢您的支持！',
    withdrawal: '【易购社区小店平台】您的提现申请已{status}，金额{amount}元，预计{time}到账。如有疑问请联系客服。',
    expire: '【易购社区小店平台】您的{serviceName}将于{expireTime}到期，请及时续费以免影响使用。',
    promoterUpgrade: '【易购社区小店平台】恭喜{promoterName}升级为{newLevel}团长！享受更多权益和佣金。',
    commission: '【易购社区小店平台】您的推广佣金{amount}元已到账，订单号{orderNo}。继续加油！'
  }
})

const testForm = reactive({
  phone: '',
  template: 'order'
})

const rules = {
  smsServiceProvider: [
    { required: true, message: '请选择短信服务商', trigger: 'change' }
  ],
  smsSignature: [
    { required: true, message: '请输入短信签名', trigger: 'blur' }
  ],
  apiKey: [
    { required: true, message: '请输入API Key', trigger: 'blur' }
  ],
  apiSecret: [
    { required: true, message: '请输入API Secret', trigger: 'blur' }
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

const sendTestSms = async () => {
  if (!testForm.phone) {
    ElMessage.warning('请输入测试手机号')
    return
  }
  
  testLoading.value = true
  
  setTimeout(() => {
    testLoading.value = false
    ElMessage.success('测试短信发送成功')
  }, 1000)
}

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style scoped>
.notification-sms {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.test-card {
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
</style>
