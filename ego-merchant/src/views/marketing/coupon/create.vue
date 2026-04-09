<template>
  <div class="coupon-create-container">
    <el-card class="form-card">
      <template #header>
        <div class="card-header">
          <span>优惠券创建</span>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" class="coupon-form">
        <el-form-item label="优惠券名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入优惠券名称" style="width: 300px" />
        </el-form-item>

        <el-form-item label="优惠券类型" prop="type">
          <el-radio-group v-model="formData.type">
            <el-radio :value="1">满减券</el-radio>
            <el-radio :value="2">无门槛券</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="优惠面额" prop="denomination">
          <el-input-number v-model="formData.denomination" :min="1" :precision="2" :step="1" style="width: 200px" />
          <span class="form-tip">元</span>
        </el-form-item>

        <el-form-item label="使用门槛" prop="threshold" v-if="formData.type === 1">
          <el-input-number v-model="formData.threshold" :min="1" :precision="2" :step="1" style="width: 200px" />
          <span class="form-tip">订单满此金额即可使用（单位：元）</span>
        </el-form-item>

        <el-form-item label="发放数量" prop="totalCount">
          <el-input-number v-model="formData.totalCount" :min="1" :max="999999" :step="1" style="width: 200px" />
          <span class="form-tip">张</span>
        </el-form-item>

        <el-form-item label="每人限领" prop="limitPerUser">
          <el-input-number v-model="formData.limitPerUser" :min="0" :max="99" :step="1" style="width: 200px" />
          <span class="form-tip">0表示不限</span>
        </el-form-item>

        <el-form-item label="有效期类型" prop="validType">
          <el-radio-group v-model="formData.validType">
            <el-radio :value="1">固定日期</el-radio>
            <el-radio :value="2">领取后生效</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime" v-if="formData.validType === 1">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime" v-if="formData.validType === 1">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="有效天数" prop="validDays" v-if="formData.validType === 2">
          <el-input-number v-model="formData.validDays" :min="1" :max="365" :step="1" style="width: 200px" />
          <span class="form-tip">天（从领取之日起）</span>
        </el-form-item>

        <el-form-item label="使用说明">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入使用说明" style="width: 400px" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit">创建优惠券</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()

const formData = reactive({
  name: '',
  type: 1,
  denomination: 10,
  threshold: 100,
  totalCount: 100,
  limitPerUser: 1,
  validType: 1,
  startTime: '',
  endTime: '',
  validDays: 7,
  description: ''
})

const formRules = {
  name: [{ required: true, message: '请输入优惠券名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择优惠券类型', trigger: 'change' }],
  denomination: [{ required: true, message: '请设置优惠面额', trigger: 'blur' }],
  totalCount: [{ required: true, message: '请设置发放数量', trigger: 'blur' }],
  validType: [{ required: true, message: '请选择有效期类型', trigger: 'change' }]
}

const handleSubmit = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      ElMessage.success('优惠券创建成功')
      handleReset()
    }
  })
}

const handleReset = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    name: '',
    type: 1,
    denomination: 10,
    threshold: 100,
    totalCount: 100,
    limitPerUser: 1,
    validType: 1,
    startTime: '',
    endTime: '',
    validDays: 7,
    description: ''
  })
}
</script>

<style scoped lang="scss">
.coupon-create-container {
  padding: 20px;
}

.form-card {
  max-width: 700px;
}

.card-header {
  font-size: 16px;
  font-weight: 600;
}

.coupon-form {
  padding: 20px 0;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
