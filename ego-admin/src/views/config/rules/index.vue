<template>
  <div class="config-rules">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>规则配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="200px" :rules="rules" ref="formRef">
        <el-form-item label="自提点审核标准" prop="pickupPointAuditStandard">
          <el-input v-model="form.pickupPointAuditStandard" type="textarea" :rows="6" placeholder="请输入自提点审核标准" style="width: 600px" />
        </el-form-item>

        <el-form-item label="预售时效范围（天）" prop="preSaleDays">
          <el-input-number v-model="form.preSaleDays" :min="1" :max="90" style="width: 200px" />
          <span class="form-unit">天</span>
        </el-form-item>

        <el-form-item label="配送范围规则" prop="deliveryRangeRule">
          <el-input v-model="form.deliveryRangeRule" type="textarea" :rows="6" placeholder="请输入配送范围规则" style="width: 600px" />
        </el-form-item>

        <el-form-item label="售后时效规则（天）" prop="afterSalesDays">
          <el-input-number v-model="form.afterSalesDays" :min="1" :max="30" style="width: 200px" />
          <span class="form-unit">天</span>
        </el-form-item>

        <el-form-item label="违规处罚规则" prop="violationPunishmentRule">
          <el-input v-model="form.violationPunishmentRule" type="textarea" :rows="6" placeholder="请输入违规处罚规则" style="width: 600px" />
        </el-form-item>

        <el-form-item label="全民团长准入与清退规则" prop="promoterAccessRule">
          <el-input v-model="form.promoterAccessRule" type="textarea" :rows="8" placeholder="请输入全民团长准入与清退规则" style="width: 600px" />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const loading = ref(false)

const form = reactive({
  pickupPointAuditStandard: '自提点审核标准：\n\n1. 资质要求\n- 提供真实有效的营业执照\n- 有固定的经营场所\n- 具备基本的仓储能力\n\n2. 场地要求\n- 面积不小于20平方米\n- 具备基本的消防设施\n- 环境整洁卫生\n\n3. 服务要求\n- 配备专职服务人员\n- 能够提供良好的售后服务\n- 遵守平台相关规定',
  preSaleDays: 7,
  deliveryRangeRule: '配送范围规则：\n\n1. 自提点配送范围\n- 默认配送范围：3公里内\n- 可根据实际情况调整\n- 特殊区域需单独申请\n\n2. 商家配送范围\n- 默认配送范围：5公里内\n- 支持多区域配送设置\n- 跨区域配送需额外收费\n\n3. 特殊商品配送\n- 生鲜商品：2公里内\n- 大件商品：支持全市配送\n- 冷链商品：需提前预约',
  afterSalesDays: 7,
  violationPunishmentRule: '违规处罚规则：\n\n1. 轻微违规\n- 首次违规：警告并责令整改\n- 整改期限：3个工作日\n- 需提交整改报告\n\n2. 一般违规\n- 暂停账号7天\n- 扣除相应保证金\n- 需参加平台培训\n\n3. 严重违规\n- 永久封禁账号\n- 扣除全部保证金\n- 追究法律责任\n\n4. 违规行为包括\n- 销售假冒伪劣商品\n- 虚假宣传\n- 恶意刷单\n- 侵犯消费者权益',
  promoterAccessRule: '全民团长准入与清退规则：\n\n【准入条件】\n1. 基本条件\n- 年满18周岁\n- 具有完全民事行为能力\n- 提供真实身份信息\n\n2. 能力要求\n- 具备一定的社交能力\n- 有稳定的客户资源\n- 能够完成平台培训\n\n3. 资质审核\n- 提交身份证明\n- 完成实名认证\n- 通过平台考核\n\n【清退条件】\n1. 主动清退\n- 提交清退申请\n- 完成订单交接\n- 结清相关款项\n\n2. 被动清退\n- 严重违规行为\n- 连续30天无推广行为\n- 推广商品存在质量问题\n- 恶意刷单或虚假推广\n\n3. 清退流程\n- 发出清退通知\n- 完成账户清算\n- 解除合作关系'
})

const rules = {
  pickupPointAuditStandard: [
    { required: true, message: '请输入自提点审核标准', trigger: 'blur' }
  ],
  preSaleDays: [
    { required: true, message: '请设置预售时效范围', trigger: 'change' }
  ],
  deliveryRangeRule: [
    { required: true, message: '请输入配送范围规则', trigger: 'blur' }
  ],
  afterSalesDays: [
    { required: true, message: '请设置售后时效规则', trigger: 'change' }
  ],
  violationPunishmentRule: [
    { required: true, message: '请输入违规处罚规则', trigger: 'blur' }
  ],
  promoterAccessRule: [
    { required: true, message: '请输入全民团长准入与清退规则', trigger: 'blur' }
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
.config-rules {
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

.form-unit {
  margin-left: 10px;
  color: #909399;
}
</style>
