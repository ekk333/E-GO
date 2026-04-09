<template>
  <div class="group-buying-create-container">
    <el-card class="form-card">
      <template #header>
        <div class="card-header">
          <span>拼团创建</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="group-form"
      >
        <el-form-item label="选择商品" prop="productId">
          <el-select
            v-model="formData.productId"
            placeholder="请选择参与拼团的商品"
            filterable
            style="width: 400px"
            @change="handleProductChange"
          >
            <el-option
              v-for="item in productList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <div class="product-option">
                <div class="product-image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
                <div class="product-info">
                  <div class="name">{{ item.name }}</div>
                  <div class="price">售价：¥{{ item.price }}</div>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="商品规格" prop="specId" v-if="formData.productId">
          <el-select
            v-model="formData.specId"
            placeholder="请选择商品规格"
            style="width: 300px"
          >
            <el-option
              v-for="spec in currentProductSpecs"
              :key="spec.id"
              :label="spec.name"
              :value="spec.id"
            >
              <span>{{ spec.name }}</span>
              <span style="margin-left: 20px; color: #909399">库存: {{ spec.stock }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="拼团价格" prop="groupPrice">
          <el-input-number
            v-model="formData.groupPrice"
            :min="0.01"
            :precision="2"
            :step="1"
            style="width: 200px"
          />
          <span class="form-tip">必须低于商品售价</span>
        </el-form-item>

        <el-form-item label="拼团人数" prop="peopleLimit">
          <el-input-number
            v-model="formData.peopleLimit"
            :min="2"
            :max="10"
            :step="1"
            style="width: 200px"
          />
          <span class="form-tip">2-10人</span>
        </el-form-item>

        <el-form-item label="拼团时效" prop="timeLimit">
          <el-select v-model="formData.timeLimit" style="width: 200px">
            <el-option :value="12" label="12小时" />
            <el-option :value="24" label="24小时" />
            <el-option :value="36" label="36小时" />
            <el-option :value="48" label="48小时" />
          </el-select>
        </el-form-item>

        <el-form-item label="限购数量" prop="limitCount">
          <el-input-number
            v-model="formData.limitCount"
            :min="1"
            :max="99"
            :step="1"
            style="width: 200px"
          />
          <span class="form-tip">每人限购件数，0表示不限</span>
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 220px"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 220px"
          />
        </el-form-item>

        <el-form-item label="团长推广">
          <el-switch v-model="formData.leaderPromotion" />
          <span class="form-tip">开启后团长可获得推广奖励</span>
        </el-form-item>

        <el-form-item label="推广佣金" v-if="formData.leaderPromotion">
          <el-input-number
            v-model="formData.leaderCommission"
            :min="1"
            :precision="2"
            :step="0.5"
            style="width: 200px"
          />
          <span class="form-tip">团长获得的比例佣金 (%)</span>
        </el-form-item>

        <el-form-item label="平台团长等级参考">
          <el-table :data="platformLevelRates" border size="small" style="width: 100%; max-width: 600px;">
            <el-table-column prop="levelName" label="等级名称" width="100" />
            <el-table-column prop="rate" label="佣金比例(%)" width="100">
              <template #default="{ row }">
                {{ row.rate }}%
              </template>
            </el-table-column>
            <el-table-column prop="taskType" label="任务类型" width="120">
              <template #default="{ row }">
                {{ getTaskTypeName(row.taskType) }}
              </template>
            </el-table-column>
            <el-table-column prop="taskValue" label="任务数值" />
          </el-table>
          <div class="form-tip">平台团长等级制度，商家可在此基础上设置合适的佣金比例</div>
        </el-form-item>

        <el-form-item label="活动说明">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入活动说明"
            style="width: 500px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit">创建拼团</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { getCommissionRules } from '@/api/platform'

interface ProductItem {
  id: number
  name: string
  price: number
  specs?: { id: number; name: string; stock: number }[]
}

const formRef = ref()

const productList = ref<ProductItem[]>([
  { id: 1, name: '新疆阿克苏冰糖心苹果', price: 68.00, specs: [{ id: 101, name: '5斤装 小果', stock: 200 }, { id: 102, name: '10斤装 大果', stock: 150 }] },
  { id: 2, name: '内蒙古风干牛肉干', price: 128.00, specs: [{ id: 201, name: '500g/袋', stock: 300 }, { id: 202, name: '1000g/袋', stock: 180 }] },
  { id: 3, name: '云南高原蓝莓', price: 88.00, specs: [{ id: 301, name: '125g*4盒', stock: 100 }] },
  { id: 4, name: '阳澄湖大闸蟹', price: 388.00, specs: [{ id: 401, name: '公4两母3两 4对', stock: 80 }, { id: 402, name: '公5两母4两 4对', stock: 50 }] },
  { id: 5, name: '东北五常大米', price: 88.00, specs: [{ id: 501, name: '5kg装', stock: 250 }, { id: 502, name: '10kg装', stock: 180 }] }
])

const formData = reactive({
  productId: null as number | null,
  specId: null as number | null,
  groupPrice: 0,
  peopleLimit: 2,
  timeLimit: 24,
  limitCount: 0,
  startTime: '',
  endTime: '',
  leaderPromotion: false,
  leaderCommission: 1,
  remark: ''
})

const platformCommission = ref(1)
const merchantCommission = ref(80)
const platformLevelRates = ref([
  { levelId: 1, levelName: '青铜团长', rate: 1, taskType: 'orderCount', taskValue: 10 },
  { levelId: 2, levelName: '白银团长', rate: 2, taskType: 'orderCount', taskValue: 50 },
  { levelId: 3, levelName: '黄金团长', rate: 3, taskType: 'orderCount', taskValue: 100 },
  { levelId: 4, levelName: '钻石团长', rate: 5, taskType: 'orderCount', taskValue: 500 }
])

const getTaskTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    orderCount: '订单量',
    amount: '成交额',
    groupCount: '开团数',
    promoteCount: '推广人数'
  }
  return typeMap[type] || type
}

onMounted(async () => {
  try {
    const rules = await getCommissionRules()
    platformLevelRates.value = rules.levelRates.map(level => ({
      ...level,
      levelId: level.levelId,
      levelName: level.levelName,
      rate: level.rate,
      taskType: level.taskType,
      taskValue: level.taskValue
    }))
    if (rules.defaultRate > 0) {
      formData.leaderCommission = rules.defaultRate
    }
  } catch (error) {
    console.error('获取平台佣金规则失败:', error)
    ElMessage.warning('获取平台佣金规则失败，使用本地默认数据')
  }
})

const formRules = {
  productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  groupPrice: [{ required: true, message: '请设置拼团价格', trigger: 'blur' }],
  peopleLimit: [{ required: true, message: '请设置拼团人数', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const currentProductSpecs = computed(() => {
  const product = productList.value.find(p => p.id === formData.productId)
  return product?.specs || []
})

const handleProductChange = (productId: number) => {
  formData.specId = null
  const product = productList.value.find(p => p.id === productId)
  if (product) {
    formData.groupPrice = Math.floor(product.price * 0.8 * 100) / 100
  }
}

const handleSubmit = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      ElMessage.success('拼团活动创建成功')
      handleReset()
    }
  })
}

const handleReset = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    productId: null,
    specId: null,
    groupPrice: 0,
    peopleLimit: 2,
    timeLimit: 24,
    limitCount: 0,
    startTime: '',
    endTime: '',
    leaderPromotion: false,
    leaderCommission: 0,
    remark: ''
  })
}
</script>

<style scoped lang="scss">
.group-buying-create-container {
  padding: 20px;
}

.form-card {
  max-width: 800px;
}

.card-header {
  font-size: 16px;
  font-weight: 600;
}

.group-form {
  padding: 20px 0;
}

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 12px;
}

.product-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;

  .product-image-placeholder {
    width: 40px;
    height: 40px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 18px;
    flex-shrink: 0;
  }

  .product-info {
    .name {
      font-size: 14px;
      color: #303133;
    }

    .price {
      font-size: 12px;
      color: #909399;
    }
  }
}


</style>
