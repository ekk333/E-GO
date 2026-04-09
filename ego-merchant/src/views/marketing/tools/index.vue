<template>
  <div class="marketing-tools-container">
    <el-tabs v-model="activeTab" type="border-card" class="marketing-tabs">
      <el-tab-pane label="满减活动" name="fullReduce">
        <el-card class="tool-card">
          <template #header>
            <div class="card-header">
              <span>满减活动设置</span>
              <el-button type="primary" size="small" @click="handleAddFullReduce">添加规则</el-button>
            </div>
          </template>

          <el-table :data="fullReduceList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="活动名称" min-width="150">
              <template #default="{ row }">
                <el-input v-if="row.isEditing" v-model="row.name" size="small" style="width: 150px" />
                <span v-else>{{ row.name }}</span>
              </template>
            </el-table-column>
            <el-table-column label="满减规则" min-width="200">
              <template #default="{ row }">
                <div v-if="row.isEditing" class="rule-edit">
                  <el-input-number v-model="row.threshold" :min="1" :precision="2" size="small" style="width: 100px" />
                  <span style="margin: 0 8px">减</span>
                  <el-input-number v-model="row.discount" :min="1" :precision="2" size="small" style="width: 100px" />
                </div>
                <span v-else class="rule-text">满{{ row.threshold }}元减{{ row.discount }}元</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" @change="handleToggleFullReduce(row)" />
              </template>
            </el-table-column>
            <el-table-column label="活动时间" min-width="200">
              <template #default="{ row }">
                <span>{{ row.startTime }} 至 {{ row.endTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <template v-if="row.isEditing">
                  <el-button type="success" link size="small" @click="handleSaveFullReduce(row)">保存</el-button>
                  <el-button type="info" link size="small" @click="handleCancelFullReduce(row)">取消</el-button>
                </template>
                <template v-else>
                  <el-button type="primary" link size="small" @click="handleEditFullReduce(row)">编辑</el-button>
                  <el-button type="danger" link size="small" @click="handleDeleteFullReduce(row)">删除</el-button>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="新人专享" name="newUser">
        <el-card class="tool-card">
          <template #header>
            <div class="card-header">
              <span>新人专享商品设置</span>
              <el-button type="primary" size="small" @click="handleAddNewUserProduct">添加商品</el-button>
            </div>
          </template>

          <el-table :data="newUserProductList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="商品信息" min-width="200">
              <template #default="{ row }">
                <div class="product-info">
                  <div class="product-image-placeholder">
                    <el-icon><Picture /></el-icon>
                  </div>
                  <div class="product-detail">
                    <div class="product-name">{{ row.productName }}</div>
                    <div class="product-price">售价: ¥{{ row.originalPrice }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="专享价格" width="120" align="center">
              <template #default="{ row }">
                <span class="special-price">¥{{ row.specialPrice }}</span>
              </template>
            </el-table-column>
            <el-table-column label="限购数量" width="100" align="center">
              <template #default="{ row }">
                {{ row.limitCount }}件
              </template>
            </el-table-column>
            <el-table-column label="已购买" width="100" align="center">
              <template #default="{ row }">
                {{ row.purchasedCount }}人
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" @change="handleToggleNewUser(row)" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="handleEditNewUser(row)">编辑</el-button>
                <el-button type="danger" link size="small" @click="handleDeleteNewUser(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-dialog v-model="newUserDialogVisible" title="设置新人专享商品" width="500px">
            <el-form :model="newUserForm" label-width="100px">
              <el-form-item label="选择商品">
                <el-select v-model="newUserForm.productId" placeholder="请选择商品" filterable style="width: 300px" @change="handleNewUserProductChange">
                  <el-option v-for="item in availableProducts" :key="item.id" :label="item.name" :value="item.id">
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
              <el-form-item label="专享价格">
                <el-input-number v-model="newUserForm.specialPrice" :min="0.01" :precision="2" style="width: 200px" />
              </el-form-item>
              <el-form-item label="限购数量">
                <el-input-number v-model="newUserForm.limitCount" :min="1" :max="10" style="width: 200px" />
              </el-form-item>
            </el-form>
            <template #footer>
              <el-button @click="newUserDialogVisible = false">取消</el-button>
              <el-button type="primary" @click="submitNewUser">确定</el-button>
            </template>
          </el-dialog>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="分享返利" name="shareRebate">
        <el-card class="tool-card">
          <template #header>
            <div class="card-header">
              <span>分享返利设置</span>
              <el-button type="primary" size="small" @click="handleAddShareProduct">添加商品</el-button>
            </div>
          </template>

          <el-form :inline="true" :model="shareFilterForm" class="filter-form" style="margin-bottom: 16px;">
            <el-form-item label="商品名称">
              <el-input v-model="shareFilterForm.productName" placeholder="请输入商品名称" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearchShare">搜索</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="shareProductList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="商品信息" min-width="200">
              <template #default="{ row }">
                <div class="product-info">
                  <div class="product-image-placeholder">
                    <el-icon><Picture /></el-icon>
                  </div>
                  <div class="product-detail">
                    <div class="product-name">{{ row.productName }}</div>
                    <div class="product-price">售价: ¥{{ row.price }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="返利方式" width="120" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.rebateType === 1" type="warning" size="small">金额</el-tag>
                <el-tag v-else type="success" size="small">百分比</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="返利金额/比例" width="120" align="center">
              <template #default="{ row }">
                <span class="rebate-value">
                  {{ row.rebateType === 1 ? `¥${row.rebateAmount}` : `${row.rebatePercent}%` }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="已返利" width="100" align="center">
              <template #default="{ row }">
                <span class="rebate-count">¥{{ row.totalRebate }}</span>
              </template>
            </el-table-column>
            <el-table-column label="分享次数" width="100" align="center">
              <template #default="{ row }">
                {{ row.shareCount }}次
              </template>
            </el-table-column>
            <el-table-column label="成交订单" width="100" align="center">
              <template #default="{ row }">
                {{ row.orderCount }}单
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-switch v-model="row.isActive" :active-value="1" :inactive-value="0" @change="handleToggleShare(row)" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="handleEditShare(row)">编辑</el-button>
                <el-button type="danger" link size="small" @click="handleDeleteShare(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-dialog v-model="shareDialogVisible" title="设置分享返利商品" width="500px">
          <el-form :model="shareForm" label-width="100px">
            <el-form-item label="选择商品">
              <el-select v-model="shareForm.productId" placeholder="请选择商品" filterable style="width: 300px">
                <el-option v-for="item in availableProducts" :key="item.id" :label="item.name" :value="item.id">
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
            <el-form-item label="返利方式">
              <el-radio-group v-model="shareForm.rebateType">
                <el-radio :value="1">固定金额</el-radio>
                <el-radio :value="2">百分比</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="返利金额" v-if="shareForm.rebateType === 1">
              <el-input-number v-model="shareForm.rebateAmount" :min="0.01" :precision="2" style="width: 200px" />
            </el-form-item>
            <el-form-item label="返利比例" v-if="shareForm.rebateType === 2">
              <el-input-number v-model="shareForm.rebatePercent" :min="1" :max="50" :precision="0" style="width: 200px" />
              <span class="form-tip">% (最高50%)</span>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="shareDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitShare">确定</el-button>
          </template>
        </el-dialog>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

const activeTab = ref('fullReduce')

interface FullReduceItem {
  id: number
  name: string
  threshold: number
  discount: number
  isActive: number
  startTime: string
  endTime: string
  isEditing?: boolean
}

interface NewUserProductItem {
  id: number
  productId: number
  productName: string
  originalPrice: number
  specialPrice: number
  limitCount: number
  purchasedCount: number
  isActive: number
}

interface ShareProductItem {
  id: number
  productId: number
  productName: string
  price: number
  rebateType: number
  rebateAmount: number
  rebatePercent: number
  totalRebate: number
  shareCount: number
  orderCount: number
  isActive: number
}

const fullReduceList = ref<FullReduceItem[]>([
  { id: 1, name: '新年满减活动', threshold: 100, discount: 10, isActive: 1, startTime: '2024-01-01', endTime: '2024-01-31' },
  { id: 2, name: '春节特惠', threshold: 200, discount: 25, isActive: 1, startTime: '2024-01-20', endTime: '2024-02-10' },
  { id: 3, name: '会员专享', threshold: 300, discount: 40, isActive: 0, startTime: '2024-02-01', endTime: '2024-02-29' }
])

const newUserProductList = ref<NewUserProductItem[]>([
  { id: 1, productId: 1, productName: '新疆阿克苏冰糖心苹果', originalPrice: 68.00, specialPrice: 38.00, limitCount: 1, purchasedCount: 128, isActive: 1 },
  { id: 2, productId: 2, productName: '内蒙古风干牛肉干', originalPrice: 128.00, specialPrice: 68.00, limitCount: 2, purchasedCount: 86, isActive: 1 },
  { id: 3, productId: 3, productName: '云南高原蓝莓', originalPrice: 88.00, specialPrice: 48.00, limitCount: 1, purchasedCount: 45, isActive: 0 }
])

const shareProductList = ref<ShareProductItem[]>([
  { id: 1, productId: 1, productName: '新疆阿克苏冰糖心苹果', price: 68.00, rebateType: 1, rebateAmount: 5, rebatePercent: 0, totalRebate: 1250, shareCount: 320, orderCount: 45, isActive: 1 },
  { id: 2, productId: 2, productName: '内蒙古风干牛肉干', price: 128.00, rebateType: 2, rebateAmount: 0, rebatePercent: 10, totalRebate: 890, shareCount: 156, orderCount: 12, isActive: 1 }
])

const shareFilterForm = reactive({
  productName: ''
})

const newUserDialogVisible = ref(false)
const shareDialogVisible = ref(false)

const newUserForm = reactive({
  productId: null as number | null,
  specialPrice: 0,
  limitCount: 1
})

const shareForm = reactive({
  productId: null as number | null,
  rebateType: 1,
  rebateAmount: 0,
  rebatePercent: 5
})

const availableProducts = ref([
  { id: 1, name: '新疆阿克苏冰糖心苹果', price: 68.00 },
  { id: 2, name: '内蒙古风干牛肉干', price: 128.00 },
  { id: 3, name: '云南高原蓝莓', price: 88.00 },
  { id: 4, name: '阳澄湖大闸蟹', price: 388.00 },
  { id: 5, name: '东北五常大米', price: 88.00 }
])

const handleAddFullReduce = () => {
  const newItem: FullReduceItem = {
    id: Date.now(),
    name: '',
    threshold: 100,
    discount: 10,
    isActive: 1,
    startTime: '2024-01-01',
    endTime: '2024-12-31',
    isEditing: true
  }
  fullReduceList.value.push(newItem)
}

const handleEditFullReduce = (row: FullReduceItem) => {
  row.isEditing = true
}

const handleSaveFullReduce = (row: FullReduceItem) => {
  if (!row.name) {
    ElMessage.warning('请输入活动名称')
    return
  }
  row.isEditing = false
  ElMessage.success('保存成功')
}

const handleCancelFullReduce = (row: FullReduceItem) => {
  if (row.id === Date.now()) {
    fullReduceList.value = fullReduceList.value.filter(item => item.id !== row.id)
  }
  row.isEditing = false
}

const handleToggleFullReduce = (row: FullReduceItem) => {
  const action = row.isActive === 1 ? '启用' : '停用'
  ElMessage.success(`${action}成功`)
}

const handleDeleteFullReduce = (row: FullReduceItem) => {
  ElMessageBox.confirm('确定要删除该满减活动吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    fullReduceList.value = fullReduceList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleAddNewUserProduct = () => {
  Object.assign(newUserForm, { productId: null, specialPrice: 0, limitCount: 1 })
  newUserDialogVisible.value = true
}

const handleNewUserProductChange = (productId: number) => {
  const product = availableProducts.value.find(p => p.id === productId)
  if (product) {
    newUserForm.specialPrice = Math.floor(product.price * 0.6 * 100) / 100
  }
}

const submitNewUser = () => {
  if (!newUserForm.productId) {
    ElMessage.warning('请选择商品')
    return
  }
  const product = availableProducts.value.find(p => p.id === newUserForm.productId)
  if (product) {
    newUserProductList.value.push({
      id: Date.now(),
      productId: newUserForm.productId,
      productName: product.name,
      originalPrice: product.price,
      specialPrice: newUserForm.specialPrice,
      limitCount: newUserForm.limitCount,
      purchasedCount: 0,
      isActive: 1
    })
    ElMessage.success('添加成功')
    newUserDialogVisible.value = false
  }
}

const handleEditNewUser = (row: NewUserProductItem) => {
  ElMessage.info('编辑功能开发中')
}

const handleDeleteNewUser = (row: NewUserProductItem) => {
  ElMessageBox.confirm('确定要删除该新人专享商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    newUserProductList.value = newUserProductList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleToggleNewUser = (row: NewUserProductItem) => {
  const action = row.isActive === 1 ? '启用' : '停用'
  ElMessage.success(`${action}成功`)
}

const handleAddShareProduct = () => {
  Object.assign(shareForm, { productId: null, rebateType: 1, rebateAmount: 0, rebatePercent: 5 })
  shareDialogVisible.value = true
}

const handleSearchShare = () => {
  ElMessage.info('搜索功能开发中')
}

const submitShare = () => {
  if (!shareForm.productId) {
    ElMessage.warning('请选择商品')
    return
  }
  const product = availableProducts.value.find(p => p.id === shareForm.productId)
  if (product) {
    shareProductList.value.push({
      id: Date.now(),
      productId: shareForm.productId,
      productName: product.name,
      price: product.price,
      rebateType: shareForm.rebateType,
      rebateAmount: shareForm.rebateAmount,
      rebatePercent: shareForm.rebatePercent,
      totalRebate: 0,
      shareCount: 0,
      orderCount: 0,
      isActive: 1
    })
    ElMessage.success('添加成功')
    shareDialogVisible.value = false
  }
}

const handleEditShare = (row: ShareProductItem) => {
  ElMessage.info('编辑功能开发中')
}

const handleDeleteShare = (row: ShareProductItem) => {
  ElMessageBox.confirm('确定要删除该分享返利商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    shareProductList.value = shareProductList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleToggleShare = (row: ShareProductItem) => {
  const action = row.isActive === 1 ? '启用' : '停用'
  ElMessage.success(`${action}成功`)
}
</script>

<style scoped lang="scss">
.marketing-tools-container {
  padding: 20px;
}

.marketing-tabs {
  min-height: 500px;
}

.tool-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;

  .product-image-placeholder {
    width: 50px;
    height: 50px;
    background: #f5f7fa;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 20px;
    flex-shrink: 0;
  }

  .product-detail {
    .product-name {
      font-size: 14px;
      color: #303133;
    }

    .product-price {
      font-size: 12px;
      color: #909399;
    }
  }
}

.special-price {
  font-size: 14px;
  font-weight: 600;
  color: #f56c6c;
}

.rebate-value {
  font-size: 14px;
  font-weight: 600;
  color: #67c23a;
}

.rebate-count {
  color: #e6a23c;
  font-weight: 600;
}

.rule-text {
  color: #606266;
}

.rule-edit {
  display: flex;
  align-items: center;
}

.form-tip {
  margin-left: 8px;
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
