<template>
  <div class="notification-wechat">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>小程序订阅消息配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="220px" :rules="rules" ref="formRef">
        <el-divider>订阅消息模板配置</el-divider>

        <el-form-item label="订单状态通知模板ID" prop="templates.orderStatus">
          <el-input v-model="form.templates.orderStatus" placeholder="请输入订单状态通知模板ID" style="width: 400px" />
        </el-form-item>

        <el-form-item label="活动通知模板ID" prop="templates.activity">
          <el-input v-model="form.templates.activity" placeholder="请输入活动通知模板ID" style="width: 400px" />
        </el-form-item>

        <el-form-item label="售后通知模板ID" prop="templates.aftersales">
          <el-input v-model="form.templates.aftersales" placeholder="请输入售后通知模板ID" style="width: 400px" />
        </el-form-item>

        <el-form-item label="佣金到账通知模板ID" prop="templates.commission">
          <el-input v-model="form.templates.commission" placeholder="请输入佣金到账通知模板ID" style="width: 400px" />
        </el-form-item>

        <el-form-item label="推广订单通知模板ID" prop="templates.promotion">
          <el-input v-model="form.templates.promotion" placeholder="请输入推广订单通知模板ID" style="width: 400px" />
        </el-form-item>

        <el-divider>消息推送触发条件</el-divider>

        <el-form-item label="订单状态通知" prop="triggers.orderStatus">
          <el-checkbox-group v-model="form.triggers.orderStatus">
            <el-checkbox label="orderCreated">订单创建</el-checkbox>
            <el-checkbox label="orderPaid">订单支付</el-checkbox>
            <el-checkbox label="orderShipped">订单发货</el-checkbox>
            <el-checkbox label="orderCompleted">订单完成</el-checkbox>
            <el-checkbox label="orderCancelled">订单取消</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="活动通知" prop="triggers.activity">
          <el-checkbox-group v-model="form.triggers.activity">
            <el-checkbox label="activityStarted">活动开始</el-checkbox>
            <el-checkbox label="activityEnded">活动结束</el-checkbox>
            <el-checkbox label="activityReminder">活动提醒</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="售后通知" prop="triggers.aftersales">
          <el-checkbox-group v-model="form.triggers.aftersales">
            <el-checkbox label="refundApplied">退款申请</el-checkbox>
            <el-checkbox label="refundApproved">退款批准</el-checkbox>
            <el-checkbox label="refundRejected">退款拒绝</el-checkbox>
            <el-checkbox label="refundCompleted">退款完成</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="佣金到账通知" prop="triggers.commission">
          <el-checkbox-group v-model="form.triggers.commission">
            <el-checkbox label="commissionEarned">佣金产生</el-checkbox>
            <el-checkbox label="commissionSettled">佣金结算</el-checkbox>
            <el-checkbox label="commissionWithdrawn">佣金提现</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="推广订单通知" prop="triggers.promotion">
          <el-checkbox-group v-model="form.triggers.promotion">
            <el-checkbox label="promotionOrderCreated">推广订单创建</el-checkbox>
            <el-checkbox label="promotionOrderPaid">推广订单支付</el-checkbox>
            <el-checkbox label="promotionOrderCompleted">推广订单完成</el-checkbox>
            <el-checkbox label="promotionCommissionEarned">推广佣金产生</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="preview-card" shadow="hover">
      <template #header>
        <span>消息预览</span>
      </template>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <span>订单状态通知示例</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="模板ID">{{ form.templates.orderStatus || '未配置' }}</el-descriptions-item>
              <el-descriptions-item label="触发条件">
                {{ form.triggers.orderStatus.length > 0 ? form.triggers.orderStatus.join(', ') : '未选择' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <span>佣金到账通知示例</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="模板ID">{{ form.templates.commission || '未配置' }}</el-descriptions-item>
              <el-descriptions-item label="触发条件">
                {{ form.triggers.commission.length > 0 ? form.triggers.commission.join(', ') : '未选择' }}
              </el-descriptions-item>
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
  templates: {
    orderStatus: 'OPENTM207081754',
    activity: 'OPENTM207081755',
    aftersales: 'OPENTM207081756',
    commission: 'OPENTM207081757',
    promotion: 'OPENTM207081758'
  },
  triggers: {
    orderStatus: ['orderCreated', 'orderPaid', 'orderShipped', 'orderCompleted', 'orderCancelled'],
    activity: ['activityStarted', 'activityEnded', 'activityReminder'],
    aftersales: ['refundApplied', 'refundApproved', 'refundRejected', 'refundCompleted'],
    commission: ['commissionEarned', 'commissionSettled', 'commissionWithdrawn'],
    promotion: ['promotionOrderCreated', 'promotionOrderPaid', 'promotionOrderCompleted', 'promotionCommissionEarned']
  }
})

const rules = {
  'templates.orderStatus': [
    { required: true, message: '请输入订单状态通知模板ID', trigger: 'blur' }
  ],
  'templates.activity': [
    { required: true, message: '请输入活动通知模板ID', trigger: 'blur' }
  ],
  'templates.aftersales': [
    { required: true, message: '请输入售后通知模板ID', trigger: 'blur' }
  ],
  'templates.commission': [
    { required: true, message: '请输入佣金到账通知模板ID', trigger: 'blur' }
  ],
  'templates.promotion': [
    { required: true, message: '请输入推广订单通知模板ID', trigger: 'blur' }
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
.notification-wechat {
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

.el-checkbox {
  margin-right: 20px;
  margin-bottom: 10px;
}
</style>
