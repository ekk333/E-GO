<template>
  <div class="promoter-management-container">
    <el-card>
      <div class="section-header">
        <span>推广佣金规则</span>
        <el-button type="primary" @click="handleSaveCommissionRule">保存规则</el-button>
      </div>

      <el-form :model="commissionRules" label-width="150px">
        <el-form-item label="默认佣金比例">
          <el-input-number v-model="commissionRules.defaultRate" :min="0" :max="100" :precision="2" placeholder="请输入默认佣金比例" style="width: 200px" />
          <span style="margin-left: 10px">%</span>
        </el-form-item>
        <el-form-item label="佣金结算周期">
          <el-select v-model="commissionRules.settlementCycle" placeholder="请选择结算周期" style="width: 200px">
            <el-option label="每日" :value="1" />
            <el-option label="每周" :value="2" />
            <el-option label="每月" :value="3" />
          </el-select>
        </el-form-item>


        <el-form-item label="等级佣金设置">
          <el-table :data="commissionRules.levelRates" border style="width: 100%" :max-height="400">
            <el-table-column prop="levelId" label="等级ID" width="80">
              <template #default="{ row, $index }">
                <el-input v-model="commissionRules.levelRates[$index].levelId" placeholder="输入等级ID" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="levelName" label="等级名称" width="100">
              <template #default="{ row, $index }">
                <el-input v-model="commissionRules.levelRates[$index].levelName" placeholder="输入等级名称" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="rate" label="佣金比例(%)" width="120">
              <template #default="{ row, $index }">
                <el-input-number v-model="commissionRules.levelRates[$index].rate" :min="0" :max="100" :precision="2" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="任务类型" width="120">
              <template #default="{ row, $index }">
                <el-select v-model="commissionRules.levelRates[$index].taskType" placeholder="选择任务类型" size="small" style="width: 100%">
                  <el-option label="订单量" :value="'orderCount'" />
                  <el-option label="成交额" :value="'amount'" />
                  <el-option label="开团数" :value="'groupCount'" />
                  <el-option label="推广人数" :value="'promoteCount'" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="任务数值" width="120">
              <template #default="{ row, $index }">
                <el-input-number 
                  v-model="commissionRules.levelRates[$index].taskValue" 
                  :min="0" 
                  :precision="0" 
                  placeholder="输入任务数值" 
                  size="small" 
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ $index }">
                <el-button link type="primary" size="small" @click="editLevelRate($index)">编辑</el-button>
                <el-button link type="danger" size="small" @click="removeLevelRate($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div style="margin-top: 10px;">
            <el-button type="primary" size="small" @click="addLevelRate">添加等级佣金</el-button>
          </div>
        </el-form-item>
        <el-form-item label="佣金扣罚规则">
          <el-input v-model="commissionRules.penaltyRule" type="textarea" :rows="4" placeholder="请输入佣金扣罚规则" />
        </el-form-item>
        
        <el-form-item label="数据同步设置">
          <el-switch v-model="commissionRules.syncWithMiniprogram" active-text="开启" inactive-text="关闭" />
          <div class="form-tip">开启后，佣金规则变更将实时同步到小程序端</div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useCommissionSystem } from '@/composables/useCommissionSystem'

const { commissionRules, updateCommissionRules } = useCommissionSystem()

// 推广佣金规则相关方法
const handleSaveCommissionRule = () => {
  // 验证规则
  const isValid = validateRules()
  if (!isValid) return
  
  // 保存规则
  updateCommissionRules(commissionRules.value)
  
  ElMessage.success('佣金规则保存成功')
}

const validateRules = () => {
  // 验证等级ID唯一性
  const levelIds = commissionRules.value.levelRates.map(item => item.levelId)
  const uniqueIds = new Set(levelIds)
  if (levelIds.length !== uniqueIds.size) {
    ElMessage.error('等级ID不能重复')
    return false
  }
  
  // 验证等级名称不能为空
  for (const item of commissionRules.value.levelRates) {
    if (!item.levelName || !item.levelId) {
      ElMessage.error('等级名称和ID不能为空')
      return false
    }
  }
  
  return true
}

const addLevelRate = () => {
  commissionRules.value.levelRates.push({ 
    levelName: '', 
    levelId: '', 
    rate: 0,
    taskType: 'orderCount',
    taskValue: 0
  })
}

const removeLevelRate = (index: number) => {
  commissionRules.value.levelRates.splice(index, 1)
}

const editLevelRate = (index: number) => {
  // 编辑等级佣金，这里可以添加更详细的编辑逻辑
  ElMessage.info('编辑等级佣金')
}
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
}
</style>