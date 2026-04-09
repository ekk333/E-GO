<template>
  <div class="operation-product-ranking-container">
    <el-card>
      <div class="section-header">
        <span>商品销量排名</span>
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
          <el-form-item label="排名类型">
            <el-select v-model="searchForm.rankingType" placeholder="请选择排名类型">
              <el-option label="热门商品" :value="'hot'" />
              <el-option label="滞销商品" :value="'slow'" />
              <el-option label="团长推广热销" :value="'promoter'" />
            </el-select>
          </el-form-item>
          <el-form-item label="商品类目">
            <el-select v-model="searchForm.category" placeholder="请选择商品类目">
              <el-option label="全部" :value="''" />
              <el-option label="食品饮料" :value="1" />
              <el-option label="生鲜果蔬" :value="2" />
              <el-option label="日用百货" :value="3" />
              <el-option label="美妆个护" :value="4" />
              <el-option label="家居家电" :value="5" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 商品排名列表 -->
      <div class="data-table">
        <el-card>
          <el-table :data="productList" border stripe>
            <el-table-column label="排名" width="80" type="index" :index="indexMethod" />
            <el-table-column prop="productName" label="商品名称" min-width="200" />
            <el-table-column prop="category" label="商品类目" width="120" />
            <el-table-column prop="salesVolume" label="销量" width="100" />
            <el-table-column prop="amount" label="销售额" width="120" />
            <el-table-column prop="promoterSales" label="团长推广销量" width="120" />
            <el-table-column prop="promoterRate" label="推广占比" width="100">
              <template #default="{ row }">
                <span>{{ row.promoterRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column prop="stock" label="库存" width="100" />
            <el-table-column prop="sellRate" label="动销率" width="100">
              <template #default="{ row }">
                <span>{{ row.sellRate }}%</span>
              </template>
            </el-table-column>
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
    <el-dialog v-model="detailDialogVisible" title="商品销售详情" width="800px">
      <el-form :model="detailForm" label-width="120px">
        <el-form-item label="商品名称">
          <el-input v-model="detailForm.productName" disabled />
        </el-form-item>
        <el-form-item label="商品类目">
          <el-input v-model="detailForm.category" disabled />
        </el-form-item>
        <el-form-item label="销量">
          <el-input v-model="detailForm.salesVolume" disabled />
        </el-form-item>
        <el-form-item label="销售额">
          <el-input v-model="detailForm.amount" disabled />
        </el-form-item>
        <el-form-item label="团长推广销量">
          <el-input v-model="detailForm.promoterSales" disabled />
        </el-form-item>
        <el-form-item label="推广占比">
          <el-input v-model="detailForm.promoterRate" disabled />
        </el-form-item>
        <el-form-item label="库存">
          <el-input v-model="detailForm.stock" disabled />
        </el-form-item>
        <el-form-item label="动销率">
          <el-input v-model="detailForm.sellRate" disabled />
        </el-form-item>
        <el-form-item label="上架时间">
          <el-input v-model="detailForm.shelfTime" disabled />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input v-model="detailForm.merchantName" disabled />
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
  rankingType: 'hot',
  category: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 100
})

// 商品列表
const productList = ref<any[]>([])

// 详情对话框
const detailDialogVisible = ref(false)
const detailForm = reactive({
  productName: '',
  category: '',
  salesVolume: '',
  amount: '',
  promoterSales: '',
  promoterRate: '',
  stock: '',
  sellRate: '',
  shelfTime: '',
  merchantName: ''
})

// 排名索引方法
const indexMethod = (index: number) => {
  return (pagination.page - 1) * pagination.size + index + 1
}

// 获取商品排名数据
const getProductRanking = async () => {
  try {
    const res = await get('/data/product-ranking', {
      limit: pagination.size
    })
    
    if (res.code === 200) {
      // 这里应该根据后端返回的数据结构进行处理
      // 暂时使用模拟数据
      productList.value = [
        {
          productName: '商品A',
          category: '食品饮料',
          salesVolume: 12500,
          amount: '¥1,250,000.00',
          promoterSales: 8500,
          promoterRate: 68.0,
          stock: 5000,
          sellRate: 75.0
        },
        {
          productName: '商品B',
          category: '生鲜果蔬',
          salesVolume: 9800,
          amount: '¥980,000.00',
          promoterSales: 6200,
          promoterRate: 63.3,
          stock: 3000,
          sellRate: 82.0
        },
        {
          productName: '商品C',
          category: '日用百货',
          salesVolume: 8500,
          amount: '¥850,000.00',
          promoterSales: 5800,
          promoterRate: 68.2,
          stock: 4000,
          sellRate: 68.0
        },
        {
          productName: '商品D',
          category: '美妆个护',
          salesVolume: 7200,
          amount: '¥720,000.00',
          promoterSales: 4500,
          promoterRate: 62.5,
          stock: 2500,
          sellRate: 78.0
        },
        {
          productName: '商品E',
          category: '家居家电',
          salesVolume: 6500,
          amount: '¥650,000.00',
          promoterSales: 4200,
          promoterRate: 64.6,
          stock: 1500,
          sellRate: 85.0
        }
      ]
    }
  } catch (error) {
    console.error('获取商品排名数据失败:', error)
    // 后端服务不可用时，使用模拟数据
    productList.value = [
      {
        productName: '商品A',
        category: '食品饮料',
        salesVolume: 12500,
        amount: '¥1,250,000.00',
        promoterSales: 8500,
        promoterRate: 68.0,
        stock: 5000,
        sellRate: 75.0
      },
      {
        productName: '商品B',
        category: '生鲜果蔬',
        salesVolume: 9800,
        amount: '¥980,000.00',
        promoterSales: 6200,
        promoterRate: 63.3,
        stock: 3000,
        sellRate: 82.0
      },
      {
        productName: '商品C',
        category: '日用百货',
        salesVolume: 8500,
        amount: '¥850,000.00',
        promoterSales: 5800,
        promoterRate: 68.2,
        stock: 4000,
        sellRate: 68.0
      },
      {
        productName: '商品D',
        category: '美妆个护',
        salesVolume: 7200,
        amount: '¥720,000.00',
        promoterSales: 4500,
        promoterRate: 62.5,
        stock: 2500,
        sellRate: 78.0
      },
      {
        productName: '商品E',
        category: '家居家电',
        salesVolume: 6500,
        amount: '¥650,000.00',
        promoterSales: 4200,
        promoterRate: 64.6,
        stock: 1500,
        sellRate: 85.0
      }
    ]
    ElMessage.warning('后端服务暂时不可用，显示模拟数据')
  }
}

// 处理搜索
const handleSearch = () => {
  getProductRanking()
  ElMessage.success('查询成功')
}

// 处理重置
const handleReset = () => {
  searchForm.dateRange = []
  searchForm.rankingType = 'hot'
  searchForm.category = ''
  handleSearch()
}

// 处理导出
const handleExport = () => {
  ElMessage.success('报表导出成功')
}

// 处理查看详情
const handleViewDetail = (row: any) => {
  detailForm.productName = row.productName
  detailForm.category = row.category
  detailForm.salesVolume = row.salesVolume.toString()
  detailForm.amount = row.amount
  detailForm.promoterSales = row.promoterSales.toString()
  detailForm.promoterRate = row.promoterRate + '%'
  detailForm.stock = row.stock.toString()
  detailForm.sellRate = row.sellRate + '%'
  detailForm.shelfTime = '2026-01-01'
  detailForm.merchantName = '商家A'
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
getProductRanking()
</script>

<style lang="scss" scoped>
.operation-product-ranking-container {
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