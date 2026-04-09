<template>
  <div class="flash-sale-create-container">
    <el-card class="form-card">
      <template #header>
        <div class="card-header">
          <span>秒杀活动创建</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="flash-sale-form"
      >
        <el-form-item label="选择商品" prop="productId">
          <el-select
            v-model="formData.productId"
            placeholder="请选择参与秒杀的商品"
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
          <el-select v-model="formData.specId" placeholder="请选择商品规格" style="width: 300px">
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

        <el-form-item label="秒杀价格" prop="flashPrice">
          <el-input-number v-model="formData.flashPrice" :min="0.01" :precision="2" :step="1" style="width: 200px" />
          <span class="form-tip">必须低于商品售价</span>
        </el-form-item>

        <el-form-item label="秒杀库存" prop="flashStock">
          <el-input-number v-model="formData.flashStock" :min="1" :max="9999" :step="1" style="width: 200px" />
          <span class="form-tip">实际库存不能超过商品规格库存</span>
        </el-form-item>

        <el-form-item label="限购数量" prop="limitCount">
          <el-input-number v-model="formData.limitCount" :min="0" :max="99" :step="1" style="width: 200px" />
          <span class="form-tip">每人限购件数，0表示不限</span>
        </el-form-item>

        <el-form-item label="秒杀时间段" prop="timeSlot">
          <el-select v-model="formData.timeSlot" placeholder="请选择秒杀时间段" style="width: 200px">
            <el-option v-for="slot in timeSlots" :key="slot.value" :label="slot.label" :value="slot.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="活动日期" prop="activityDate">
          <el-date-picker
            v-model="formData.activityDate"
            type="date"
            placeholder="选择活动日期"
            value-format="YYYY-MM-DD"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="活动说明">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入活动说明" style="width: 500px" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit">创建秒杀</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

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

const timeSlots = [
  { value: '10:00', label: '10:00 - 12:00' },
  { value: '12:00', label: '12:00 - 14:00' },
  { value: '14:00', label: '14:00 - 16:00' },
  { value: '16:00', label: '16:00 - 18:00' },
  { value: '20:00', label: '20:00 - 22:00' },
  { value: '22:00', label: '22:00 - 24:00' }
]

const formData = reactive({
  productId: null as number | null,
  specId: null as number | null,
  flashPrice: 0,
  flashStock: 10,
  limitCount: 1,
  timeSlot: '',
  activityDate: '',
  remark: ''
})

const formRules = {
  productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  flashPrice: [{ required: true, message: '请设置秒杀价格', trigger: 'blur' }],
  flashStock: [{ required: true, message: '请设置秒杀库存', trigger: 'blur' }],
  timeSlot: [{ required: true, message: '请选择秒杀时间段', trigger: 'change' }],
  activityDate: [{ required: true, message: '请选择活动日期', trigger: 'change' }]
}

const currentProductSpecs = computed(() => {
  const product = productList.value.find(p => p.id === formData.productId)
  return product?.specs || []
})

const handleProductChange = (productId: number) => {
  formData.specId = null
  const product = productList.value.find(p => p.id === productId)
  if (product) {
    formData.flashPrice = Math.floor(product.price * 0.5 * 100) / 100
  }
}

const handleSubmit = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      ElMessage.success('秒杀活动创建成功')
      handleReset()
    }
  })
}

const handleReset = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {
    productId: null,
    specId: null,
    flashPrice: 0,
    flashStock: 10,
    limitCount: 1,
    timeSlot: '',
    activityDate: '',
    remark: ''
  })
}
</script>

<style scoped lang="scss">
.flash-sale-create-container {
  padding: 20px;
}

.form-card {
  max-width: 800px;
}

.card-header {
  font-size: 16px;
  font-weight: 600;
}

.flash-sale-form {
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
