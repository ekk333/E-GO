<template>
  <div class="after-sale-settings-container">
    <el-card class="settings-card">
      <template #header>
        <span>售后时效设置</span>
      </template>
      <el-form :model="timeSettings" label-width="150px">
        <el-form-item label="售后申请时效">
          <div class="setting-row">
            <span class="setting-label">订单完成后</span>
            <el-input-number v-model="timeSettings.refundDays" :min="1" :max="365" />
            <span class="setting-suffix">天内可申请售后</span>
          </div>
          <div class="setting-tip">用户可在订单完成后指定天数内提交售后申请</div>
        </el-form-item>

        <el-form-item label="退货时效">
          <div class="setting-row">
            <span class="setting-label">审核通过后</span>
            <el-input-number v-model="timeSettings.returnDays" :min="1" :max="30" />
            <span class="setting-suffix">天内须退回商品</span>
          </div>
          <div class="setting-tip">用户须在审核通过后指定天数内完成退货</div>
        </el-form-item>

        <el-form-item label="自动拒绝超时申请">
          <el-switch v-model="timeSettings.autoReject" />
          <div class="setting-tip">开启后，超时未处理的售后申请将自动被拒绝</div>
        </el-form-item>

        <el-form-item label="超时自动拒绝">
          <div class="setting-row" v-if="timeSettings.autoReject">
            <span class="setting-label">售后申请提交后</span>
            <el-input-number v-model="timeSettings.autoRejectDays" :min="1" :max="30" />
            <span class="setting-suffix">天未处理自动拒绝</span>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSaveTimeSettings">保存设置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="settings-card">
      <template #header>
        <span>售后规则设置</span>
      </template>
      <el-form :model="ruleSettings" label-width="150px">
        <el-form-item label="允许售后的订单状态">
          <el-checkbox-group v-model="ruleSettings.allowRefundStatus">
            <el-checkbox label="paid">已付款未发货</el-checkbox>
            <el-checkbox label="shipped">已发货未收货</el-checkbox>
            <el-checkbox label="completed">已完成</el-checkbox>
          </el-checkbox-group>
          <div class="setting-tip">选择哪些订单状态下允许用户申请售后</div>
        </el-form-item>

        <el-form-item label="退款方式">
          <el-checkbox-group v-model="ruleSettings.refundMethods">
            <el-checkbox label="original">原路退回</el-checkbox>
            <el-checkbox label="balance">退回余额</el-checkbox>
          </el-checkbox-group>
          <div class="setting-tip">选择允许的退款方式</div>
        </el-form-item>

        <el-form-item label="退货地址管理">
          <div class="address-list">
            <div v-for="(addr, index) in ruleSettings.returnAddresses" :key="index" class="address-item">
              <div class="address-info">
                <div class="address-contact">{{ addr.contact }} {{ addr.phone }}</div>
                <div class="address-detail">{{ addr.address }}</div>
              </div>
              <div class="address-actions">
                <el-button type="primary" link size="small" @click="handleEditAddress(index)">编辑</el-button>
                <el-button type="danger" link size="small" @click="handleDeleteAddress(index)">删除</el-button>
              </div>
            </div>
            <el-button type="primary" link @click="handleAddAddress">
              <el-icon><Plus /></el-icon>
              添加退货地址
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="退货说明">
          <el-input
            v-model="ruleSettings.returnInstructions"
            type="textarea"
            :rows="4"
            placeholder="请输入退货说明"
            style="width: 500px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSaveRuleSettings">保存设置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="settings-card">
      <template #header>
        <span>推广佣金扣减规则</span>
      </template>
      <el-form :model="commissionSettings" label-width="180px">
        <el-form-item label="退款时扣减佣金">
          <el-switch v-model="commissionSettings.enableDeduct" />
          <div class="setting-tip">开启后，用户退款时将同步扣减推广人的佣金</div>
        </el-form-item>

        <el-form-item label="佣金扣减方式" v-if="commissionSettings.enableDeduct">
          <el-radio-group v-model="commissionSettings.deductType">
            <el-radio value="proportion">按比例扣减</el-radio>
            <el-radio value="full">全额扣减</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="扣减比例" v-if="commissionSettings.enableDeduct && commissionSettings.deductType === 'proportion'">
          <div class="setting-row">
            <el-input-number v-model="commissionSettings.deductRate" :min="0" :max="100" :precision="0" />
            <span class="setting-suffix">%</span>
          </div>
          <div class="setting-tip">退款时按此比例扣减推广人佣金</div>
        </el-form-item>

        <el-form-item label="允许退款后复佣">
          <el-switch v-model="commissionSettings.allowReCommission" />
          <div class="setting-tip">开启后，如用户重新下单，可重新获得佣金</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSaveCommissionSettings">保存设置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog v-model="addressDialogVisible" :title="addressDialogTitle" width="500px">
      <el-form :model="addressForm" label-width="100px">
        <el-form-item label="收货人">
          <el-input v-model="addressForm.contact" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="addressForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="收货地址">
          <el-input v-model="addressForm.address" type="textarea" :rows="3" placeholder="请输入详细地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addressDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddress">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const timeSettings = reactive({
  refundDays: 7,
  returnDays: 7,
  autoReject: true,
  autoRejectDays: 3
})

const ruleSettings = reactive({
  allowRefundStatus: ['paid', 'shipped', 'completed'],
  refundMethods: ['original', 'balance'],
  returnAddresses: [
    { contact: '王经理', phone: '138****1234', address: '上海市浦东新区某某路100号' },
    { contact: '李经理', phone: '139****5678', address: '北京市朝阳区某某街道88号' }
  ],
  returnInstructions: '1. 请在退货前与客服联系确认\n2. 退货时请保持商品完好\n3. 请使用快递寄回，运费到付'
})

const commissionSettings = reactive({
  enableDeduct: true,
  deductType: 'proportion',
  deductRate: 100,
  allowReCommission: true
})

const addressDialogVisible = ref(false)
const addressDialogTitle = ref('')
const editingAddressIndex = ref(-1)
const addressForm = reactive({
  contact: '',
  phone: '',
  address: ''
})

const handleSaveTimeSettings = () => {
  ElMessage.success('售后时效设置已保存')
}

const handleSaveRuleSettings = () => {
  ElMessage.success('售后规则设置已保存')
}

const handleSaveCommissionSettings = () => {
  ElMessage.success('佣金扣减规则已保存')
}

const handleAddAddress = () => {
  addressDialogTitle.value = '添加退货地址'
  editingAddressIndex.value = -1
  addressForm.contact = ''
  addressForm.phone = ''
  addressForm.address = ''
  addressDialogVisible.value = true
}

const handleEditAddress = (index: number) => {
  addressDialogTitle.value = '编辑退货地址'
  editingAddressIndex.value = index
  const addr = ruleSettings.returnAddresses[index]
  addressForm.contact = addr.contact
  addressForm.phone = addr.phone
  addressForm.address = addr.address
  addressDialogVisible.value = true
}

const handleDeleteAddress = (index: number) => {
  ruleSettings.returnAddresses.splice(index, 1)
  ElMessage.success('删除成功')
}

const submitAddress = () => {
  if (!addressForm.contact || !addressForm.phone || !addressForm.address) {
    ElMessage.warning('请填写完整的地址信息')
    return
  }

  if (editingAddressIndex.value === -1) {
    ruleSettings.returnAddresses.push({ ...addressForm })
    ElMessage.success('添加成功')
  } else {
    ruleSettings.returnAddresses[editingAddressIndex.value] = { ...addressForm }
    ElMessage.success('更新成功')
  }
  addressDialogVisible.value = false
}
</script>

<style scoped lang="scss">
.after-sale-settings-container {
  padding: 20px;
}

.settings-card {
  margin-bottom: 20px;
  max-width: 800px;
}

.setting-row {
  display: flex;
  align-items: center;
  gap: 8px;

  .setting-label {
    color: #606266;
  }

  .setting-suffix {
    color: #909399;
  }
}

.setting-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  line-height: 1.5;
}

.address-list {
  .address-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;
    margin-bottom: 12px;

    .address-info {
      .address-contact {
        font-size: 14px;
        color: #303133;
        margin-bottom: 4px;
      }

      .address-detail {
        font-size: 12px;
        color: #909399;
      }
    }

    .address-actions {
      display: flex;
      gap: 8px;
    }
  }
}
</style>
