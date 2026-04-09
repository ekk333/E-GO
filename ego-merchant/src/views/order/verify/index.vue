<template>
  <div class="order-verify-container">
    <el-card class="main-card">
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="scan-area">
            <div class="scan-title">
              <el-icon><Camera /></el-icon>
              <span>扫码核销</span>
            </div>
            <div class="scan-input">
              <el-input
                v-model="scanCode"
                placeholder="请输入核销码或扫描订单二维码"
                size="large"
                @keyup.enter="handleVerify"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button type="primary" size="large" @click="handleVerify" :loading="verifying">
                核销
              </el-button>
            </div>
            <div class="scan-tips">
              <p>支持扫描订单核销码进行核销</p>
              <p>或输入订单核销码后按回车键</p>
            </div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="manual-area">
            <div class="manual-title">
              <el-icon><Edit /></el-icon>
              <span>手动核销</span>
            </div>
            <el-form :model="manualForm" label-width="80px">
              <el-form-item label="订单号">
                <el-input v-model="manualForm.orderNo" placeholder="请输入订单号" />
              </el-form-item>
              <el-form-item label="验证码">
                <el-input v-model="manualForm.code" placeholder="请输入验证码" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleManualVerify">确认核销</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="log-card">
      <template #header>
        <div class="card-header">
          <span>核销记录</span>
          <el-button type="success" size="small" @click="handleBatchVerify">批量核销</el-button>
        </div>
      </template>

      <el-table :data="verifyLogList" border stripe>
        <el-table-column type="selection" width="50" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" min-width="150">
          <template #default="{ row }">
            <div class="product-info">
              <div class="product-name">{{ row.productName }}</div>
              <div class="product-spec">{{ row.spec }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="receiverName" label="收货人" width="100" />
        <el-table-column prop="verifyCode" label="核销码" width="120" />
        <el-table-column label="核销状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '已核销' : '未核销' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="verifyTime" label="核销时间" width="160" />
        <el-table-column prop="operator" label="操作员" width="100" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleViewLog(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="resultDialogVisible" title="核销结果" width="400px">
      <div class="verify-result" v-if="verifyResult">
        <el-result
          :icon="verifyResult.success ? 'success' : 'error'"
          :title="verifyResult.success ? '核销成功' : '核销失败'"
        >
          <template #sub-title>
            <div v-if="verifyResult.success">
              <p>订单号: {{ verifyResult.orderNo }}</p>
              <p>商品: {{ verifyResult.productName }}</p>
              <p>收货人: {{ verifyResult.receiverName }}</p>
            </div>
            <div v-else>
              <p>{{ verifyResult.message }}</p>
            </div>
          </template>
        </el-result>
      </div>
      <template #footer>
        <el-button type="primary" @click="resultDialogVisible = false">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Camera, Search, Edit } from '@element-plus/icons-vue'

interface VerifyLog {
  id: number
  orderNo: string
  productName: string
  spec: string
  receiverName: string
  verifyCode: string
  status: number
  verifyTime: string
  operator: string
}

const scanCode = ref('')
const verifying = ref(false)
const resultDialogVisible = ref(false)
const verifyResult = ref<{ success: boolean; orderNo?: string; productName?: string; receiverName?: string; message?: string } | null>(null)

const manualForm = reactive({
  orderNo: '',
  code: ''
})

const verifyLogList = ref<VerifyLog[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const mockData: VerifyLog[] = [
  { id: 1, orderNo: 'DD202401150001', productName: '新疆阿克苏冰糖心苹果', spec: '10斤装 大果', receiverName: '张三', verifyCode: 'HX202401001', status: 1, verifyTime: '2024-01-15 14:30:25', operator: '管理员' },
  { id: 2, orderNo: 'DD202401150002', productName: '内蒙古风干牛肉干', spec: '500g/袋', receiverName: '李四', verifyCode: 'HX202401002', status: 1, verifyTime: '2024-01-15 15:20:10', operator: '管理员' },
  { id: 3, orderNo: 'DD202401140001', productName: '云南高原蓝莓', spec: '125g*4盒', receiverName: '王五', verifyCode: 'HX202401003', status: 0, verifyTime: '-', operator: '-' },
  { id: 4, orderNo: 'DD202401140002', productName: '阳澄湖大闸蟹', spec: '888型', receiverName: '赵六', verifyCode: 'HX202401004', status: 1, verifyTime: '2024-01-14 18:45:30', operator: '管理员' },
  { id: 5, orderNo: 'DD202401130001', productName: '东北五常大米', spec: '10kg装', receiverName: '孙七', verifyCode: 'HX202401005', status: 0, verifyTime: '-', operator: '-' }
]

const fetchData = () => {
  verifyLogList.value = mockData
  pagination.total = mockData.length
}

const handleVerify = () => {
  if (!scanCode.value) {
    ElMessage.warning('请输入核销码')
    return
  }
  verifying.value = true
  setTimeout(() => {
    verifying.value = false
    if (scanCode.value.startsWith('HX')) {
      verifyResult.value = {
        success: true,
        orderNo: 'DD202401150001',
        productName: '新疆阿克苏冰糖心苹果',
        receiverName: '张三'
      }
    } else {
      verifyResult.value = {
        success: false,
        message: '无效的核销码'
      }
    }
    resultDialogVisible.value = true
    scanCode.value = ''
  }, 1000)
}

const handleManualVerify = () => {
  if (!manualForm.orderNo || !manualForm.code) {
    ElMessage.warning('请填写完整的订单号和验证码')
    return
  }
  ElMessage.success('核销成功')
  manualForm.orderNo = ''
  manualForm.code = ''
}

const handleBatchVerify = () => {
  ElMessage.info('批量核销功能开发中')
}

const handleViewLog = (row: VerifyLog) => {
  ElMessage.info('查看记录功能开发中')
}

const handleSizeChange = () => {
  fetchData()
}

const handlePageChange = () => {
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.order-verify-container {
  padding: 20px;
}

.main-card {
  margin-bottom: 20px;
}

.scan-area,
.manual-area {
  padding: 20px;

  .scan-title,
  .manual-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #303133;
  }
}

.scan-input {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  .el-input {
    flex: 1;
  }
}

.scan-tips {
  color: #909399;
  font-size: 12px;

  p {
    margin: 4px 0;
  }
}

.manual-area {
  border-left: 1px solid #eee;
}

.log-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.product-info {
  .product-name {
    font-size: 14px;
    color: #303133;
  }

  .product-spec {
    font-size: 12px;
    color: #909399;
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
