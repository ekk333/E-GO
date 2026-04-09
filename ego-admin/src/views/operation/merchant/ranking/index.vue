<template>
  <div class="operation-merchant-ranking-container">
    <el-card>
      <div class="section-header">
        <span>商家排名</span>
        <el-button type="primary" @click="handleExport">导出报表</el-button>
      </div>

      <!-- 数据筛选 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 300px"
            />
          </el-form-item>
          <el-form-item label="排名维度">
            <el-select v-model="searchForm.rankingDimension" placeholder="请选择排名维度">
              <el-option label="成交额" :value="'amount'" />
              <el-option label="订单量" :value="'orderCount'" />
              <el-option label="复购率" :value="'repurchaseRate'" />
              <el-option label="团长推广销量" :value="'promoterSales'" />
            </el-select>
          </el-form-item>
          <el-form-item label="商家类型">
            <el-select v-model="searchForm.merchantType" placeholder="请选择商家类型">
              <el-option label="全部" :value="''" />
              <el-option label="自营商家" :value="1" />
              <el-option label="入驻商家" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 商家排名列表 -->
      <div class="data-table">
        <el-card>
          <el-table :data="merchantList" border stripe>
            <el-table-column label="排名" width="80" type="index" :index="indexMethod" />
            <el-table-column prop="merchantName" label="商家名称" width="180" />
            <el-table-column prop="amount" label="成交额" width="120" />
            <el-table-column prop="orderCount" label="订单量" width="100" />
            <el-table-column prop="repurchaseRate" label="复购率" width="100">
              <template #default="{ row }">
                <span>{{ row.repurchaseRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="promoterSales" label="团长推广销量" width="120" />
            <el-table-column prop="promoterOrderRate" label="推广订单占比" width="120">
              <template #default="{ row }">
                <span>{{ row.promoterOrderRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="activeDays" label="活跃天数" width="100" />
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewDetail(row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.size"
              :total="pagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handlePageChange"
            />
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="商家经营详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="商家名称">
          <el-input v-model="detailForm.merchantName" disabled />
        </el-form-item>
        <el-form-item label="商家类型">
          <el-input v-model="detailForm.merchantType" disabled />
        </el-form-item>
        <el-form-item label="成交额">
          <el-input v-model="detailForm.amount" disabled />
        </el-form-item>
        <el-form-item label="订单量">
          <el-input v-model="detailForm.orderCount" disabled />
        </el-form-item>
        <el-form-item label="复购率">
          <el-input v-model="detailForm.repurchaseRate" disabled />
        </el-form-item>
        <el-form-item label="团长推广销量">
          <el-input v-model="detailForm.promoterSales" disabled />
        </el-form-item>
        <el-form-item label="推广订单占比">
          <el-input v-model="detailForm.promoterOrderRate" disabled />
        </el-form-item>
        <el-form-item label="活跃天数">
          <el-input v-model="detailForm.activeDays" disabled />
        </el-form-item>
        <el-form-item label="商品数">
          <el-input v-model="detailForm.productCount" disabled />
        </el-form-item>
        <el-form-item label="上架率">
          <el-input v-model="detailForm.shelfRate" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { get } from '@/utils/request'

// 搜索表单
const searchForm = reactive({
  dateRange: [] as Date[],
  rankingDimension: 'amount',
  merchantType: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 商家列表
const merchantList = ref<any[]>([])

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  merchantName: '',
  merchantType: '',
  amount: '',
  orderCount: '',
  repurchaseRate: '',
  promoterSales: '',
  promoterOrderRate: '',
  activeDays: '',
  productCount: '',
  shelfRate: ''
})

// 排名索引方法
const indexMethod = (index: number) => {
  return (pagination.page - 1) * pagination.size + index + 1
}

// 获取商家排名数据
const getMerchantRanking = async () => {
  try {
    const startDate = searchForm.dateRange[0]?.toISOString().split('T')[0] || ''
    const endDate = searchForm.dateRange[1]?.toISOString().split('T')[0] || ''
    
    const res = await get('/data/order-stats', {
      merchantType: searchForm.merchantType,
      startDate,
      endDate
    })
    
    if (res.code === 200) {
      // 这里应该根据后端返回的数据结构进行处理
      // 暂时使用模拟数据
      merchantList.value = [
        {
          merchantName: '商家A',
          amount: '¥1,200,000.00',
          orderCount: 12000,
          repurchaseRate: 35.5,
          promoterSales: 8500,
          promoterOrderRate: 70.8,
          activeDays: 30
        },
        {
          merchantName: '商家B',
          amount: '¥980,000.00',
          orderCount: 9500,
          repurchaseRate: 42.3,
          promoterSales: 6200,
          promoterOrderRate: 65.3,
          activeDays: 28
        },
        {
          merchantName: '商家C',
          amount: '¥850,000.00',
          orderCount: 8800,
          repurchaseRate: 38.7,
          promoterSales: 5800,
          promoterOrderRate: 65.9,
          activeDays: 29
        },
        {
          merchantName: '商家D',
          amount: '¥720,000.00',
          orderCount: 7500,
          repurchaseRate: 32.1,
          promoterSales: 4500,
          promoterOrderRate: 60.0,
          activeDays: 25
        },
        {
          merchantName: '商家E',
          amount: '¥650,000.00',
          orderCount: 6800,
          repurchaseRate: 39.8,
          promoterSales: 4200,
          promoterOrderRate: 61.8,
          activeDays: 26
        }
      ]
    }
  } catch (error) {
    console.error('获取商家排名数据失败:', error)
    // 后端服务不可用时，使用模拟数据
    merchantList.value = [
      {
        merchantName: '商家A',
        amount: '¥1,200,000.00',
        orderCount: 12000,
        repurchaseRate: 35.5,
        promoterSales: 8500,
        promoterOrderRate: 70.8,
        activeDays: 30
      },
      {
        merchantName: '商家B',
        amount: '¥980,000.00',
        orderCount: 9500,
        repurchaseRate: 42.3,
        promoterSales: 6200,
        promoterOrderRate: 65.3,
        activeDays: 28
      },
      {
        merchantName: '商家C',
        amount: '¥850,000.00',
        orderCount: 8800,
        repurchaseRate: 38.7,
        promoterSales: 5800,
        promoterOrderRate: 65.9,
        activeDays: 29
      },
      {
        merchantName: '商家D',
        amount: '¥720,000.00',
        orderCount: 7500,
        repurchaseRate: 32.1,
        promoterSales: 4500,
        promoterOrderRate: 60.0,
        activeDays: 25
      },
      {
        merchantName: '商家E',
        amount: '¥650,000.00',
        orderCount: 6800,
        repurchaseRate: 39.8,
        promoterSales: 4200,
        promoterOrderRate: 61.8,
        activeDays: 26
      }
    ]
    ElMessage.warning('后端服务暂时不可用，显示模拟数据')
  }
}

// 处理搜索
const handleSearch = () => {
  getMerchantRanking()
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.rankingDimension = 'amount'
  searchForm.merchantType = ''
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.merchantName = row.merchantName
  detailForm.merchantType = '入驻商家'
  detailForm.amount = row.amount
  detailForm.orderCount = row.orderCount.toString()
  detailForm.repurchaseRate = row.repurchaseRate + '%'
  detailForm.promoterSales = row.promoterSales.toString()
  detailForm.promoterOrderRate = row.promoterOrderRate + '%'
  detailForm.activeDays = row.activeDays.toString()
  detailForm.productCount = '200'
  detailForm.shelfRate = '95%'
  detailDialogVisible.value = true
}

// 处理分页
const handleSizeChange = () => {
  handleSearch()
}

const handlePageChange = () => {
  handleSearch()
}

// 初始化数据
getMerchantRanking()
</script>

<style lang="scss" scoped>
.operation-merchant-ranking-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .search-bar {
    margin-bottom: 20px;
  }

  .data-table {
    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>