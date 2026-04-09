<template>
  <div class="product-publish-container">
    <div class="nav-tabs">
      <div
        v-for="(tab, index) in tabs"
        :key="tab.key"
        :class="['nav-tab', { active: activeTab === index }]"
        @click="activeTab = index"
      >
        {{ tab.name }}
      </div>
    </div>

    <el-card class="form-card">
      <div v-show="activeTab === 0" class="tab-content">
        <el-form :model="basicForm" label-width="100px">
          <el-form-item label="商品分类" required>
            <el-cascader
              v-model="basicForm.categoryId"
              :options="categoryOptions"
              :props="{ checkStrictly: true, label: 'name', value: 'id' }"
              placeholder="请选择商品分类"
              clearable
              style="width: 400px"
            />
          </el-form-item>
          <el-form-item label="商品名称" required>
            <el-input v-model="basicForm.name" placeholder="请输入商品名称" style="width: 400px" />
          </el-form-item>
          <el-form-item label="商品副标题">
            <el-input v-model="basicForm.subtitle" placeholder="请输入商品副标题" style="width: 400px" />
          </el-form-item>
          <el-form-item label="商品描述">
            <el-input v-model="basicForm.description" type="textarea" :rows="4" placeholder="请输入商品描述" style="width: 500px" />
          </el-form-item>
          <el-form-item label="商品品牌">
            <el-select v-model="basicForm.brandId" placeholder="请选择品牌" clearable style="width: 200px">
              <el-option label="无品牌" :value="0" />
              <el-option label="新疆特产" :value="1" />
              <el-option label="内蒙古特产" :value="2" />
              <el-option label="云南特产" :value="3" />
              <el-option label="阳澄湖大闸蟹" :value="4" />
              <el-option label="东北特产" :value="5" />
            </el-select>
          </el-form-item>
          <el-form-item label="产地">
            <el-input v-model="basicForm.origin" placeholder="请输入产地" style="width: 200px" />
          </el-form-item>
          <el-form-item label="配送服务" required>
            <el-checkbox-group v-model="basicForm.deliveryServices">
              <el-checkbox label="dinein">堂食服务</el-checkbox>
              <el-checkbox label="pickup">到店自提</el-checkbox>
              <el-checkbox label="delivery">门店配送</el-checkbox>
            </el-checkbox-group>
            <div class="form-tip">请至少选择一种配送服务</div>
          </el-form-item>
        </el-form>
      </div>

      <div v-show="activeTab === 1" class="tab-content">
        <el-form :model="specForm" label-width="100px">
          <el-form-item label="规格类型">
            <el-radio-group v-model="specForm.type">
              <el-radio :value="1">单规格</el-radio>
              <el-radio :value="2">多规格</el-radio>
            </el-radio-group>
          </el-form-item>

          <template v-if="specForm.type === 1">
            <el-form-item label="售价">
              <el-input-number v-model="specForm.price" :min="0" :precision="2" style="width: 150px" />
              <span class="form-tip">元</span>
            </el-form-item>
            <el-form-item label="划线价">
              <el-input-number v-model="specForm.originalPrice" :min="0" :precision="2" style="width: 150px" />
              <span class="form-tip">元</span>
            </el-form-item>
            <el-form-item label="商品库存">
              <el-input-number v-model="specForm.stock" :min="0" style="width: 150px" />
              <span class="form-tip">件</span>
            </el-form-item>
            <el-form-item label="商品编码">
              <el-input v-model="specForm.code" placeholder="请输入商品编码" style="width: 200px" />
            </el-form-item>
          </template>

          <template v-else>
            <div class="spec-table">
              <el-table :data="specForm.specs" border>
                <el-table-column label="规格" prop="name" width="150">
                  <template #default="{ row, $index }">
                    <el-input v-model="row.name" placeholder="规格名称" size="small" />
                  </template>
                </el-table-column>
                <el-table-column label="售价" prop="price" width="150">
                  <template #default="{ row }">
                    <el-input-number v-model="row.price" :min="0" :precision="2" size="small" style="width: 120px" />
                  </template>
                </el-table-column>
                <el-table-column label="划线价" prop="originalPrice" width="150">
                  <template #default="{ row }">
                    <el-input-number v-model="row.originalPrice" :min="0" :precision="2" size="small" style="width: 120px" />
                  </template>
                </el-table-column>
                <el-table-column label="库存" prop="stock" width="150">
                  <template #default="{ row }">
                    <el-input-number v-model="row.stock" :min="0" size="small" style="width: 120px" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="80">
                  <template #default="{ $index }">
                    <el-button type="danger" link size="small" @click="specForm.specs.splice($index, 1)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-button type="primary" link size="small" @click="specForm.specs.push({ name: '', price: 0, originalPrice: 0, stock: 0 })" style="margin-top: 10px;">
                添加规格
              </el-button>
            </div>
          </template>
        </el-form>
      </div>

      <div v-show="activeTab === 2" class="tab-content">
        <el-form :model="imageForm" label-width="100px">
          <el-form-item label="主图">
            <div class="image-upload-list">
              <div v-for="(img, index) in imageForm.mainImages" :key="index" class="image-item">
                <el-image
                  v-if="img && !img.startsWith('data:')"
                  :src="img"
                  fit="cover"
                  class="image-preview"
                />
                <div v-else-if="img && img.startsWith('data:')" class="image-preview image-data-preview">
                  <img :src="img" alt="预览" />
                </div>
                <div v-else class="image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
                <div class="image-actions">
                  <el-button type="primary" link size="small" v-if="index > 0" @click="moveImage(index, -1)">前移</el-button>
                  <el-button type="primary" link size="small" v-if="index < imageForm.mainImages.length - 1" @click="moveImage(index, 1)">后移</el-button>
                  <el-button type="danger" link size="small" @click="removeImage('main', index)">删除</el-button>
                </div>
              </div>
              <div class="image-add" @click="triggerUpload('main')">
                <el-icon><Plus /></el-icon>
                <span>添加图片</span>
              </div>
              <input
                type="file"
                ref="mainImageInput"
                accept="image/*"
                style="display: none"
                @change="handleFileChange($event, 'main')"
              />
            </div>
            <div class="form-tip">建议尺寸: 800x800，最大不超过5MB，支持jpg、png格式</div>
          </el-form-item>
          <el-form-item label="详情图片">
            <div class="image-upload-list">
              <div v-for="(img, index) in imageForm.detailImages" :key="index" class="image-item">
                <el-image
                  v-if="img && !img.startsWith('data:')"
                  :src="img"
                  fit="cover"
                  class="image-preview"
                />
                <div v-else-if="img && img.startsWith('data:')" class="image-preview image-data-preview">
                  <img :src="img" alt="预览" />
                </div>
                <div v-else class="image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
                <div class="image-actions">
                  <el-button type="danger" link size="small" @click="removeImage('detail', index)">删除</el-button>
                </div>
              </div>
              <div class="image-add" @click="triggerUpload('detail')">
                <el-icon><Plus /></el-icon>
                <span>添加图片</span>
              </div>
              <input
                type="file"
                ref="detailImageInput"
                accept="image/*"
                style="display: none"
                @change="handleFileChange($event, 'detail')"
              />
            </div>
            <div class="form-tip">建议尺寸: 800x800，最大不超过5MB，支持jpg、png格式</div>
          </el-form-item>
        </el-form>
      </div>

      <div v-show="activeTab === 3" class="tab-content">
        <el-form :model="presellForm" label-width="100px">
          <el-form-item label="预售模式">
            <el-switch v-model="presellForm.enabled" />
          </el-form-item>
          <template v-if="presellForm.enabled">
            <el-form-item label="发货时间">
              <el-date-picker
                v-model="presellForm.deliveryTime"
                type="datetime"
                placeholder="选择发货时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 220px"
              />
            </el-form-item>
            <el-form-item label="预售说明">
              <el-input v-model="presellForm.remark" type="textarea" :rows="3" placeholder="请输入预售说明" style="width: 400px" />
            </el-form-item>
          </template>
        </el-form>
      </div>

      <div v-show="activeTab === 4" class="tab-content">
        <el-form :model="promotionForm" label-width="100px">
          <el-form-item label="促销设置">
            <el-switch v-model="promotionForm.enabled" />
          </el-form-item>
          <template v-if="promotionForm.enabled">
            <el-form-item label="团购价格">
              <el-input-number v-model="promotionForm.groupPrice" :min="0" :precision="2" style="width: 150px" />
              <span class="form-tip">元</span>
            </el-form-item>
            <el-form-item label="团购人数">
              <el-input-number v-model="promotionForm.groupPeople" :min="2" :max="10" style="width: 150px" />
              <span class="form-tip">人</span>
            </el-form-item>
            <el-form-item label="团长佣金">
              <el-input-number v-model="promotionForm.leaderCommission" :min="0" :precision="2" style="width: 150px" />
              <span class="form-tip">元</span>
            </el-form-item>
          </template>
        </el-form>
      </div>

      <div v-show="activeTab === 5" class="tab-content">
        <el-form :model="publishForm" label-width="100px">
          <el-form-item label="发布方式">
            <el-radio-group v-model="publishForm.type">
              <el-radio :value="1">立即发布</el-radio>
              <el-radio :value="2">定时发布</el-radio>
              <el-radio :value="3">存为草稿</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="上架时间" v-if="publishForm.type === 2">
            <el-date-picker
              v-model="publishForm.publishTime"
              type="datetime"
              placeholder="选择上架时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 220px"
            />
          </el-form-item>
        </el-form>
      </div>

      <div class="form-footer">
        <el-button @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="primary" @click="handlePublish" :loading="publishing">发布商品</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture, Plus } from '@element-plus/icons-vue'
import { useCategoryStore } from '@/store/modules/category'
import { publishProduct, type PublishProductData } from '@/api/product'

const route = useRoute()
const categoryStore = useCategoryStore()

const activeTab = ref(0)
const publishing = ref(false)
const mainImageInput = ref<HTMLInputElement | null>(null)
const detailImageInput = ref<HTMLInputElement | null>(null)
const currentUploadType = ref<'main' | 'detail'>('main')

const tabs = [
  { key: 'basic', name: '基本信息' },
  { key: 'spec', name: '规格库存' },
  { key: 'image', name: '商品图片' },
  { key: 'presell', name: '预售设置' },
  { key: 'promotion', name: '促销设置' },
  { key: 'publish', name: '发布设置' }
]

const categoryOptions = computed(() => categoryStore.categoryList)

const basicForm = reactive({
  categoryId: [] as number[],
  name: '',
  subtitle: '',
  description: '',
  brandId: null as number | null,
  origin: '',
  deliveryServices: [] as string[]
})

const specForm = reactive({
  type: 1,
  price: 0,
  originalPrice: 0,
  stock: 0,
  code: '',
  specs: [{ name: '', price: 0, originalPrice: 0, stock: 0 }]
})

const imageForm = reactive({
  mainImages: [] as string[],
  detailImages: [] as string[]
})

const presellForm = reactive({
  enabled: false,
  deliveryTime: '',
  remark: ''
})

const promotionForm = reactive({
  enabled: false,
  groupPrice: 0,
  groupPeople: 2,
  leaderCommission: 0
})

const publishForm = reactive({
  type: 1,
  publishTime: ''
})

const triggerUpload = (type: 'main' | 'detail') => {
  currentUploadType.value = type
  if (type === 'main' && mainImageInput.value) {
    mainImageInput.value.click()
  } else if (type === 'detail' && detailImageInput.value) {
    detailImageInput.value.click()
  }
}

const handleFileChange = (event: Event, type: 'main' | 'detail') => {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const file = input.files[0]

  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过5MB')
    return
  }

  if (!file.type.startsWith('image/')) {
    ElMessage.error('请选择图片文件')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e.target?.result as string
    if (type === 'main') {
      imageForm.mainImages.push(base64)
    } else {
      imageForm.detailImages.push(base64)
    }
  }
  reader.onerror = () => {
    ElMessage.error('图片读取失败，请重试')
  }
  reader.readAsDataURL(file)

  input.value = ''
}

const removeImage = (type: 'main' | 'detail', index: number) => {
  if (type === 'main') {
    imageForm.mainImages.splice(index, 1)
  } else {
    imageForm.detailImages.splice(index, 1)
  }
}

const moveImage = (index: number, direction: number) => {
  const temp = imageForm.mainImages[index]
  imageForm.mainImages[index] = imageForm.mainImages[index + direction]
  imageForm.mainImages[index + direction] = temp
}

const handleSaveDraft = async () => {
  if (basicForm.deliveryServices.length === 0) {
    ElMessage.warning('请至少选择一种配送服务')
    activeTab.value = 0
    return
  }
  ElMessage.success('草稿保存成功')
}

const handlePublish = async () => {
  if (!basicForm.name) {
    ElMessage.warning('请输入商品名称')
    activeTab.value = 0
    return
  }
  if (basicForm.deliveryServices.length === 0) {
    ElMessage.warning('请至少选择一种配送服务')
    activeTab.value = 0
    return
  }
  if (imageForm.mainImages.length === 0) {
    ElMessage.warning('请至少上传一张主图')
    activeTab.value = 2
    return
  }

  publishing.value = true

  try {
    const publishData: PublishProductData = {
      categoryId: basicForm.categoryId[basicForm.categoryId.length - 1] || 1,
      name: basicForm.name,
      subtitle: basicForm.subtitle,
      description: basicForm.description || '',
      brandId: basicForm.brandId,
      origin: basicForm.origin,
      price: specForm.price || 0,
      originalPrice: specForm.originalPrice,
      stock: specForm.stock || 0,
      code: specForm.code,
      images: imageForm.mainImages,
      detailImages: imageForm.detailImages,
      supportDineIn: basicForm.deliveryServices.includes('dinein'),
      supportPickup: basicForm.deliveryServices.includes('pickup'),
      supportDelivery: basicForm.deliveryServices.includes('delivery'),
      presellEnabled: presellForm.enabled,
      presellDeliveryTime: presellForm.deliveryTime,
      promotionEnabled: promotionForm.enabled,
      groupPrice: promotionForm.groupPrice,
      groupPeople: promotionForm.groupPeople,
      publishType: publishForm.type,
      publishTime: publishForm.publishTime
    }

    await publishProduct(publishData)
    ElMessage.success('商品发布成功，小程序端将实时同步展示')

    setTimeout(() => {
      window.location.reload()
    }, 2000)
  } catch (error: any) {
    console.error('商品发布失败:', error)
    const errorMsg = error?.response?.data?.message || error.message || '商品发布失败，请重试'
    ElMessage.error(errorMsg)
  } finally {
    publishing.value = false
  }
}
</script>

<style scoped lang="scss">
.product-publish-container {
  padding: 20px;
}

.nav-tabs {
  display: flex;
  background: #f5f7fa;
  border-radius: 4px;
  padding: 4px;
  margin-bottom: 20px;

  .nav-tab {
    flex: 1;
    text-align: center;
    padding: 12px 20px;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.3s;
    font-size: 14px;
    color: #606266;

    &:hover {
      color: #409eff;
    }

    &.active {
      background: #fff;
      color: #409eff;
      font-weight: 600;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
  }
}

.form-card {
  .tab-content {
    padding: 20px 0;
    min-height: 400px;
  }

  .form-footer {
    display: flex;
    justify-content: center;
    gap: 20px;
    padding-top: 20px;
    border-top: 1px solid #eee;
    margin-top: 20px;
  }
}

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 12px;
}

.image-upload-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  .image-item {
    .image-placeholder {
      width: 100px;
      height: 100px;
      background: #f5f7fa;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #909399;
      font-size: 32px;
      border: 1px dashed #dcdfe6;
    }

    .image-preview {
      width: 100px;
      height: 100px;
      border-radius: 4px;
      overflow: hidden;
    }

    .image-data-preview {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f7fa;
      border: 1px dashed #dcdfe6;

      img {
        max-width: 100%;
        max-height: 100%;
        object-fit: cover;
      }
    }

    .image-actions {
      display: flex;
      justify-content: center;
      gap: 4px;
      margin-top: 8px;
    }
  }

  .image-add {
    width: 100px;
    height: 100px;
    background: #fafafa;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: #909399;
    font-size: 12px;
    cursor: pointer;
    border: 1px dashed #dcdfe6;
    transition: all 0.3s;

    &:hover {
      color: #409eff;
      border-color: #409eff;
    }
  }
}
</style>
