<template>
  <div class="operation-promoter-custom-container">
    <el-card>
      <div class="section-header">
        <span>自定义报表</span>
        <div class="export-buttons">
          <el-button type="primary" @click="handleExportExcel">导出Excel</el-button>
          <el-button type="primary" @click="handleExportPDF">导出PDF</el-button>
        </div>
      </div>

      <!-- 自定义筛选条件 -->
      <div class="filter-section">
        <el-card>
          <template #header>
            <span>筛选条件</span>
          </template>
          <el-form :model="filterForm" label-width="120px">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="时间范围">
                  <el-date-picker
                    v-model="filterForm.dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="团长等级">
                  <el-select v-model="filterForm.level" placeholder="请选择团长等级" style="width: 100%">
                    <el-option label="全部" :value="''" />
                    <el-option label="普通团长" :value="1" />
                    <el-option label="高级团长" :value="2" />
                    <el-option label="钻石团长" :value="3" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所属区域">
                  <el-select v-model="filterForm.region" placeholder="请选择所属区域" style="width: 100%">
                    <el-option label="全部" :value="''" />
                    <el-option label="朝阳区" :value="1" />
                    <el-option label="海淀区" :value="2" />
                    <el-option label="东城区" :value="3" />
                    <el-option label="西城区" :value="4" />
                    <el-option label="丰台区" :value="5" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="业绩范围">
                  <el-input-number v-model="filterForm.minPerformance" placeholder="最低业绩" style="width: 48%" />
                  <span style="margin: 0 4px">至</span>
                  <el-input-number v-model="filterForm.maxPerformance" placeholder="最高业绩" style="width: 48%" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="活跃天数">
                  <el-input-number v-model="filterForm.minActiveDays" placeholder="最少天数" style="width: 48%" />
                  <span style="margin: 0 4px">至</span>
                  <el-input-number v-model="filterForm.maxActiveDays" placeholder="最多天数" style="width: 48%" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="注册时间">
                  <el-date-picker
                    v-model="filterForm.registerDateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="包含字段">
                  <el-checkbox-group v-model="filterForm.fields">
                    <el-checkbox label="promoterName">团长名称</el-checkbox>
                    <el-checkbox label="level">团长等级</el-checkbox>
                    <el-checkbox label="orderCount">推广订单量</el-checkbox>
                    <el-checkbox label="amount">成交额</el-checkbox>
                    <el-checkbox label="commission">佣金收入</el-checkbox>
                    <el-checkbox label="clickRate">点击率</el-checkbox>
                    <el-checkbox label="conversionRate">转化率</el-checkbox>
                    <el-checkbox label="repurchaseRate">复购率</el-checkbox>
                    <el-checkbox label="activeDays">活跃天数</el-checkbox>
                    <el-checkbox label="registerTime">注册时间</el-checkbox>
                    <el-checkbox label="region">所属区域</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24" style="text-align: right">
                <el-button type="primary" @click="handleGenerateReport">生成报表</el-button>
                <el-button @click="handleResetFilter">重置</el-button>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>

      <!-- 报表结果 -->
      <div class="report-section" v-if="reportData.length > 0">
        <el-card>
          <template #header>
            <span>报表结果</span>
          </template>
          <el-table :data="reportData" border stripe>
            <el-table-column v-if="filterForm.fields.includes('promoterName')" prop="promoterName" label="团长名称" width="150" />
            <el-table-column v-if="filterForm.fields.includes('level')" prop="level" label="团长等级" width="100">
              <template #default="{ row }">
                <el-tag :type="row.level === 1 ? '' : row.level === 2 ? 'warning' : 'danger'" size="small">
                  {{ row.level === 1 ? '普通' : row.level === 2 ? '高级' : '钻石' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column v-if="filterForm.fields.includes('orderCount')" prop="orderCount" label="推广订单量" width="120" />
            <el-table-column v-if="filterForm.fields.includes('amount')" prop="amount" label="成交额" width="120" />
            <el-table-column v-if="filterForm.fields.includes('commission')" prop="commission" label="佣金收入" width="120" />
            <el-table-column v-if="filterForm.fields.includes('clickRate')" prop="clickRate" label="点击率" width="100">
              <template #default="{ row }">
                <span>{{ row.clickRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column v-if="filterForm.fields.includes('conversionRate')" prop="conversionRate" label="转化率" width="100">
              <template #default="{ row }">
                <span>{{ row.conversionRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column v-if="filterForm.fields.includes('repurchaseRate')" prop="repurchaseRate" label="复购率" width="100">
              <template #default="{ row }">
                <span>{{ row.repurchaseRate }}%</span>
              </template>
            </el-table-column>
            <el-table-column v-if="filterForm.fields.includes('activeDays')" prop="activeDays" label="活跃天数" width="100" />
            <el-table-column v-if="filterForm.fields.includes('registerTime')" prop="registerTime" label="注册时间" width="180" />
            <el-table-column v-if="filterForm.fields.includes('region')" prop="region" label="所属区域" width="120" />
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

      <!-- 空状态 -->
      <div class="empty-section" v-else>
        <el-empty description="请设置筛选条件并生成报表" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

// 筛选表单
const filterForm = reactive({
  dateRange: [] as Date[],
  level: '',
  region: '',
  minPerformance: 0,
  maxPerformance: 0,
  minActiveDays: 0,
  maxActiveDays: 0,
  registerDateRange: [] as Date[],
  fields: ['promoterName', 'level', 'orderCount', 'amount', 'commission']
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 报表数据
const reportData = ref([])

// 生成报表
const handleGenerateReport = () => {
  ElMessage.success('报表生成成功')
  // 模拟数据
  reportData.value = [
    {
      promoterName: '团长A',
      level: 3,
      orderCount: 1250,
      amount: '¥125,000.00',
      commission: '¥12,500.00',
      clickRate: 12.5,
      conversionRate: 3.6,
      repurchaseRate: 32.5,
      activeDays: 30,
      registerTime: '2026-01-01',
      region: '朝阳区'
    },
    {
      promoterName: '团长B',
      level: 2,
      orderCount: 980,
      amount: '¥98,000.00',
      commission: '¥9,800.00',
      clickRate: 10.2,
      conversionRate: 3.3,
      repurchaseRate: 28.7,
      activeDays: 28,
      registerTime: '2026-01-05',
      region: '海淀区'
    },
    {
      promoterName: '团长C',
      level: 3,
      orderCount: 850,
      amount: '¥85,000.00',
      commission: '¥8,500.00',
      clickRate: 9.8,
      conversionRate: 3.3,
      repurchaseRate: 29.1,
      activeDays: 29,
      registerTime: '2026-01-10',
      region: '东城区'
    }
  ]
  pagination.total = reportData.value.length
}

// 重置筛选条件
const handleResetFilter = () => {
  filterForm.dateRange = []
  filterForm.level = ''
  filterForm.region = ''
  filterForm.minPerformance = 0
  filterForm.maxPerformance = 0
  filterForm.minActiveDays = 0
  filterForm.maxActiveDays = 0
  filterForm.registerDateRange = []
  filterForm.fields = ['promoterName', 'level', 'orderCount', 'amount', 'commission']
  reportData.value = []
}

// 导出Excel
const handleExportExcel = () => {
  if (reportData.value.length === 0) {
    ElMessage.warning('请先生成报表再导出')
    return
  }
  ElMessage.success('Excel导出成功')
}

// 导出PDF
const handleExportPDF = () => {
  if (reportData.value.length === 0) {
    ElMessage.warning('请先生成报表再导出')
    return
  }
  ElMessage.success('PDF导出成功')
}

// 处理分页
const handleSizeChange = () => {
  // 分页逻辑
}

const handlePageChange = () => {
  // 分页逻辑
}
</script>

<style lang="scss" scoped>
.operation-promoter-custom-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .export-buttons {
      display: flex;
      gap: 10px;
    }
  }

  .filter-section {
    margin-bottom: 20px;
  }

  .report-section {
    margin-bottom: 20px;
  }

  .empty-section {
    padding: 40px 0;
    text-align: center;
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