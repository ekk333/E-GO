<template>
  <div class="merchant-package-container">
    <el-tabs v-model="activeTab">
      <!-- 套餐配置 -->
      <el-tab-pane label="套餐配置" name="package">
        <el-card>
          <div class="section-header">
            <span>套餐列表</span>
            <el-button type="primary" @click="handleAddPackage">新增套餐</el-button>
          </div>
          <el-table :data="packageList" border stripe>
            <el-table-column prop="name" label="套餐名称" width="120" />
            <el-table-column prop="price" label="价格 (元/月)" width="100" />
            <el-table-column prop="duration" label="时长上限" width="120" />
            <el-table-column prop="productLimit" label="商品数量" width="100" />
            <el-table-column prop="promoterLimit" label="团长数量" width="100" />
            <el-table-column prop="orderLimit" label="订单额度" width="100" />
            <el-table-column prop="features" label="功能权限" min-width="200">
              <template #default="{ row }">
                <el-tag v-for="(feature, index) in row.features" :key="index" size="small" style="margin-right: 5px">
                  {{ feature }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="handleEditPackage(row, $index)">编辑</el-button>
                <el-button link type="danger" @click="handleDeletePackage($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 套餐续费 -->
      <el-tab-pane label="套餐续费" name="renewal">
        <el-card>
          <div class="search-bar">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="商家名称">
                <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
              </el-form-item>
              <el-form-item label="到期时间">
                <el-date-picker
                  v-model="searchForm.expireDate"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button @click="handleReset">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
          <el-table :data="renewalList" border stripe>
            <el-table-column prop="merchantName" label="商家名称" min-width="150" />
            <el-table-column prop="currentPackage" label="当前套餐" width="120" />
            <el-table-column prop="expireDate" label="到期时间" width="160" />
            <el-table-column prop="daysLeft" label="剩余天数" width="90" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.daysLeft)">
                  {{ getStatusText(row.daysLeft) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleRenewal(row)">续费</el-button>
                <el-button link type="warning" @click="handleAutoRenewal(row)">
                  {{ row.autoRenewal ? '取消自动续费' : '开通自动续费' }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 配额管理 -->
      <el-tab-pane label="配额管理" name="quota">
        <el-card>
          <div class="search-bar">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="商家名称">
                <el-input v-model="searchForm.merchantName" placeholder="请输入商家名称" clearable />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearch">查询</el-button>
              </el-form-item>
            </el-form>
          </div>
          <el-table :data="quotaList" border stripe>
            <el-table-column prop="merchantName" label="商家名称" min-width="150" />
            <el-table-column prop="package" label="套餐" width="120" />
            <el-table-column prop="productLimit" label="商品数量" width="100" />
            <el-table-column prop="promoterLimit" label="团长数量" width="100" />
            <el-table-column prop="orderLimit" label="订单额度 (万)" width="100" />
            <el-table-column prop="marketing" label="营销工具" width="100">
              <template #default="{ row }">
                <el-tag :type="row.marketing ? 'success' : 'info'">
                  {{ row.marketing ? '已开启' : '已关闭' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="promotion" label="全民团长" width="100">
              <template #default="{ row }">
                <el-tag :type="row.promotion ? 'success' : 'info'">
                  {{ row.promotion ? '已开启' : '已关闭' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditQuota(row)">调整</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 套餐编辑对话框 -->
    <el-dialog v-model="packageDialogVisible" :title="packageDialogTitle" width="700px">
      <el-form :model="packageForm" label-width="120px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="套餐名称" required>
              <el-input v-model="packageForm.name" placeholder="请输入套餐名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="价格 (元/月)" required>
              <el-input-number v-model="packageForm.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="商品数量上限" required>
              <el-input-number v-model="packageForm.productLimit" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="团长数量上限" required>
              <el-input-number v-model="packageForm.promoterLimit" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="订单额度 (万)" required>
              <el-input-number v-model="packageForm.orderLimit" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="时长上限 (月)" required>
              <el-input-number v-model="packageForm.duration" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="功能权限" required>
          <el-checkbox-group v-model="packageForm.features">
            <el-checkbox label="商品管理">商品管理</el-checkbox>
            <el-checkbox label="订单管理">订单管理</el-checkbox>
            <el-checkbox label="团长管理">团长管理</el-checkbox>
            <el-checkbox label="营销工具">营销工具</el-checkbox>
            <el-checkbox label="数据分析">数据分析</el-checkbox>
            <el-checkbox label="全民团长">全民团长</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="packageDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePackageConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 续费对话框 -->
    <el-dialog v-model="renewalDialogVisible" title="套餐续费" width="500px">
      <el-form :model="renewalForm" label-width="100px">
        <el-form-item label="商家名称">
          <el-input v-model="renewalForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="当前套餐">
          <el-input v-model="renewalForm.currentPackage" disabled />
        </el-form-item>
        <el-form-item label="续费套餐">
          <el-select v-model="renewalForm.packageId" placeholder="请选择续费套餐" style="width: 100%">
            <el-option v-for="pkg in packageList" :key="pkg.id" :label="pkg.name" :value="pkg.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="续费时长">
          <el-input-number v-model="renewalForm.months" :min="1" :max="12" />
        </el-form-item>
        <el-form-item label="支付方式">
          <el-radio-group v-model="renewalForm.paymentMethod">
            <el-radio label="wechat">微信支付</el-radio>
            <el-radio label="alipay">支付宝</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renewalDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleRenewalConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 配额调整对话框 -->
    <el-dialog v-model="quotaDialogVisible" title="配额调整" width="600px">
      <el-form :model="quotaForm" label-width="120px">
        <el-form-item label="商家名称">
          <el-input v-model="quotaForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="商品数量">
          <el-input-number v-model="quotaForm.productLimit" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="团长数量">
          <el-input-number v-model="quotaForm.promoterLimit" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="订单额度 (万)">
          <el-input-number v-model="quotaForm.orderLimit" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="营销工具">
          <el-switch v-model="quotaForm.marketing" active-text="开启" inactive-text="关闭" />
        </el-form-item>
        <el-form-item label="全民团长">
          <el-switch v-model="quotaForm.promotion" active-text="开启" inactive-text="关闭" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="quotaDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleQuotaConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'

const activeTab = ref('package')

const searchForm = reactive({
  merchantName: '',
  expireDate: null
})

const packageList = ref([
  { id: 1, name: '免费版', price: 0, duration: 1, productLimit: 50, promoterLimit: 10, orderLimit: 100, features: ['商品管理', '订单管理'] },
  { id: 2, name: '基础版', price: 299, duration: 12, productLimit: 200, promoterLimit: 50, orderLimit: 500, features: ['商品管理', '订单管理', '团长管理', '营销工具'] },
  { id: 3, name: '高级版', price: 599, duration: 12, productLimit: 1000, promoterLimit: 200, orderLimit: 2000, features: ['商品管理', '订单管理', '团长管理', '营销工具', '数据分析', '全民团长'] }
])

const renewalList = ref([
  { merchantName: '某某社区超市', currentPackage: '基础版', expireDate: '2024-02-15', daysLeft: 15, autoRenewal: false },
  { merchantName: '便利小店', currentPackage: '高级版', expireDate: '2024-02-05', daysLeft: 5, autoRenewal: true },
  { merchantName: '生鲜果蔬店', currentPackage: '免费版', expireDate: '2024-03-01', daysLeft: 30, autoRenewal: false }
])

const quotaList = ref([
  { merchantName: '某某社区超市', package: '基础版', productLimit: 200, promoterLimit: 50, orderLimit: 500, marketing: true, promotion: false },
  { merchantName: '便利小店', package: '高级版', productLimit: 1000, promoterLimit: 200, orderLimit: 2000, marketing: true, promotion: true }
])

const packageDialogVisible = ref(false)
const renewalDialogVisible = ref(false)
const quotaDialogVisible = ref(false)
const editingPackageIndex = ref(-1)
const currentRenewal = ref<any>({})
const currentQuota = ref<any>({})

const packageForm = reactive({
  name: '',
  price: 0,
  duration: 1,
  productLimit: 50,
  promoterLimit: 10,
  orderLimit: 100,
  features: [] as string[]
})

const renewalForm = reactive({
  merchantName: '',
  currentPackage: '',
  packageId: null,
  months: 1,
  paymentMethod: 'wechat'
})

const quotaForm = reactive({
  merchantName: '',
  productLimit: 0,
  promoterLimit: 0,
  orderLimit: 0,
  marketing: false,
  promotion: false
})

const packageDialogTitle = computed(() => editingPackageIndex.value >= 0 ? '编辑套餐' : '新增套餐')

const handleAddPackage = () => {
  editingPackageIndex.value = -1
  Object.assign(packageForm, { name: '', price: 0, duration: 1, productLimit: 50, promoterLimit: 10, orderLimit: 100, features: [] })
  packageDialogVisible.value = true
}

const handleEditPackage = (row: any, index: number) => {
  editingPackageIndex.value = index
  Object.assign(packageForm, { ...row })
  packageDialogVisible.value = true
}

const handleDeletePackage = (index: number) => {
  packageList.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const handlePackageConfirm = () => {
  if (editingPackageIndex.value >= 0) {
    Object.assign(packageList.value[editingPackageIndex.value], packageForm)
  } else {
    packageList.value.push({ id: Date.now(), ...packageForm })
  }
  packageDialogVisible.value = false
  ElMessage.success('保存成功')
}

const handleSearch = () => {
  ElMessage.success('查询成功')
}

const handleReset = () => {
  searchForm.merchantName = ''
  searchForm.expireDate = null
}

const handleRenewal = (row: any) => {
  currentRenewal.value = { ...row }
  Object.assign(renewalForm, {
    merchantName: row.merchantName,
    currentPackage: row.currentPackage,
    packageId: null,
    months: 1,
    paymentMethod: 'wechat'
  })
  renewalDialogVisible.value = true
}

const handleRenewalConfirm = () => {
  renewalDialogVisible.value = false
  ElMessage.success('续费成功')
}

const handleAutoRenewal = (row: any) => {
  row.autoRenewal = !row.autoRenewal
  ElMessage.success(row.autoRenewal ? '已开通自动续费' : '已取消自动续费')
}

const handleEditQuota = (row: any) => {
  currentQuota.value = { ...row }
  Object.assign(quotaForm, { ...row })
  quotaDialogVisible.value = true
}

const handleQuotaConfirm = () => {
  quotaDialogVisible.value = false
  ElMessage.success('配额调整成功')
}

const getStatusType = (daysLeft: number) => {
  if (daysLeft <= 3) return 'danger'
  if (daysLeft <= 7) return 'warning'
  return 'success'
}

const getStatusText = (daysLeft: number) => {
  if (daysLeft <= 3) return '即将到期'
  if (daysLeft <= 7) return '即将到期'
  return '正常'
}
</script>

<style lang="scss" scoped>
.merchant-package-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
  }

  .search-bar {
    margin-bottom: 20px;
  }
}
</style>
