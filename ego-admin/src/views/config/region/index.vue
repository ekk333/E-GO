<template>
  <div class="config-region">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>地区管理</span>
          <el-button type="primary" @click="handleAdd">添加地区配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="200px" :rules="rules" ref="formRef">
        <el-form-item label="选择地区" prop="region">
          <el-cascader
            v-model="form.region"
            :options="regionOptions"
            :props="cascaderProps"
            placeholder="请选择省市区"
            style="width: 400px"
            clearable
          />
        </el-form-item>

        <el-form-item label="配送限制">
          <el-switch v-model="form.deliveryRestriction" />
          <span class="switch-label">{{ form.deliveryRestriction ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="配送范围（公里）" prop="deliveryRange" v-if="form.deliveryRestriction">
          <el-input-number v-model="form.deliveryRange" :min="1" :max="100" style="width: 200px" />
          <span class="form-unit">公里</span>
        </el-form-item>

        <el-form-item label="团长推广限制">
          <el-switch v-model="form.promoterRestriction" />
          <span class="switch-label">{{ form.promoterRestriction ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="推广区域限制说明" prop="promoterRegionRestriction" v-if="form.promoterRestriction">
          <el-input v-model="form.promoterRegionRestriction" type="textarea" :rows="4" placeholder="请输入推广区域限制说明" style="width: 600px" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="saveRegion" :loading="loading">保存配置</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="list-card" shadow="hover">
      <template #header>
        <span>已配置地区列表</span>
      </template>

      <el-table :data="regionList" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="region" label="地区" min-width="200" />
        <el-table-column prop="deliveryRestriction" label="配送限制" width="120">
          <template #default="{ row }">
            <el-tag :type="row.deliveryRestriction ? 'success' : 'info'">
              {{ row.deliveryRestriction ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="deliveryRange" label="配送范围" width="120">
          <template #default="{ row }">
            {{ row.deliveryRestriction ? row.deliveryRange + '公里' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="promoterRestriction" label="推广限制" width="120">
          <template #default="{ row }">
            <el-tag :type="row.promoterRestriction ? 'success' : 'info'">
              {{ row.promoterRestriction ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const formRef = ref()
const loading = ref(false)

const form = reactive({
  region: [],
  deliveryRestriction: false,
  deliveryRange: 5,
  promoterRestriction: false,
  promoterRegionRestriction: ''
})

const cascaderProps = {
  label: 'label',
  value: 'value',
  children: 'children'
}

const regionOptions = [
  {
    value: '110000',
    label: '北京市',
    children: [
      {
        value: '110100',
        label: '北京市',
        children: [
          { value: '110101', label: '东城区' },
          { value: '110102', label: '西城区' },
          { value: '110105', label: '朝阳区' },
          { value: '110106', label: '丰台区' },
          { value: '110107', label: '石景山区' },
          { value: '110108', label: '海淀区' },
          { value: '110109', label: '门头沟区' },
          { value: '110111', label: '房山区' },
          { value: '110112', label: '通州区' },
          { value: '110113', label: '顺义区' },
          { value: '110114', label: '昌平区' },
          { value: '110115', label: '大兴区' },
          { value: '110116', label: '怀柔区' },
          { value: '110117', label: '平谷区' },
          { value: '110118', label: '密云区' },
          { value: '110119', label: '延庆区' }
        ]
      }
    ]
  },
  {
    value: '310000',
    label: '上海市',
    children: [
      {
        value: '310100',
        label: '上海市',
        children: [
          { value: '310101', label: '黄浦区' },
          { value: '310104', label: '徐汇区' },
          { value: '310105', label: '长宁区' },
          { value: '310106', label: '静安区' },
          { value: '310107', label: '普陀区' },
          { value: '310109', label: '虹口区' },
          { value: '310110', label: '杨浦区' },
          { value: '310112', label: '闵行区' },
          { value: '310113', label: '宝山区' },
          { value: '310114', label: '嘉定区' },
          { value: '310115', label: '浦东新区' },
          { value: '310116', label: '金山区' },
          { value: '310117', label: '松江区' },
          { value: '310118', label: '青浦区' },
          { value: '310120', label: '奉贤区' },
          { value: '310151', label: '崇明区' }
        ]
      }
    ]
  },
  {
    value: '440000',
    label: '广东省',
    children: [
      {
        value: '440100',
        label: '广州市',
        children: [
          { value: '440103', label: '荔湾区' },
          { value: '440104', label: '越秀区' },
          { value: '440105', label: '海珠区' },
          { value: '440106', label: '天河区' },
          { value: '440111', label: '白云区' },
          { value: '440112', label: '黄埔区' },
          { value: '440113', label: '番禺区' },
          { value: '440114', label: '花都区' },
          { value: '440115', label: '南沙区' },
          { value: '440117', label: '从化区' },
          { value: '440118', label: '增城区' }
        ]
      },
      {
        value: '440300',
        label: '深圳市',
        children: [
          { value: '440303', label: '罗湖区' },
          { value: '440304', label: '福田区' },
          { value: '440305', label: '南山区' },
          { value: '440306', label: '宝安区' },
          { value: '440307', label: '龙岗区' },
          { value: '440308', label: '盐田区' },
          { value: '440309', label: '龙华区' },
          { value: '440310', label: '坪山区' },
          { value: '440311', label: '光明区' }
        ]
      }
    ]
  }
]

const regionList = ref([
  {
    id: 1,
    region: '北京市-北京市-朝阳区',
    regionCode: ['110000', '110100', '110105'],
    deliveryRestriction: true,
    deliveryRange: 5,
    promoterRestriction: true,
    promoterRegionRestriction: '仅限朝阳区本地团长推广'
  },
  {
    id: 2,
    region: '上海市-上海市-浦东新区',
    regionCode: ['310000', '310100', '310115'],
    deliveryRestriction: true,
    deliveryRange: 8,
    promoterRestriction: false,
    promoterRegionRestriction: ''
  },
  {
    id: 3,
    region: '广东省-广州市-天河区',
    regionCode: ['440000', '440100', '440106'],
    deliveryRestriction: false,
    deliveryRange: 0,
    promoterRestriction: true,
    promoterRegionRestriction: '天河区团长优先推广'
  }
])

const rules = {
  region: [
    { required: true, message: '请选择地区', trigger: 'change' }
  ]
}

const handleAdd = () => {
  resetForm()
}

const saveRegion = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    
    setTimeout(() => {
      loading.value = false
      ElMessage.success('配置保存成功')
      resetForm()
    }, 1000)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const resetForm = () => {
  form.region = []
  form.deliveryRestriction = false
  form.deliveryRange = 5
  form.promoterRestriction = false
  form.promoterRegionRestriction = ''
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const handleEdit = (row: any) => {
  form.region = row.regionCode
  form.deliveryRestriction = row.deliveryRestriction
  form.deliveryRange = row.deliveryRange
  form.promoterRestriction = row.promoterRestriction
  form.promoterRegionRestriction = row.promoterRegionRestriction
  ElMessage.info('已加载配置，请修改后保存')
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该地区配置吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    regionList.value = regionList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  } catch (error) {
  }
}

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style scoped>
.config-region {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.list-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-unit {
  margin-left: 10px;
  color: #909399;
}

.switch-label {
  margin-left: 10px;
  color: #606266;
}
</style>
