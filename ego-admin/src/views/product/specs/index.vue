<template>
  <div class="specs-container">
    <el-card>
      <div class="section-header">
        <span>商品规格与参数管理</span>
      </div>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="规格配置">
          <div class="specs-header">
            <el-button type="primary" @click="handleAddSpec">新增规格</el-button>
          </div>

          <el-table :data="specList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="规格名称" min-width="150" />
            <el-table-column prop="type" label="规格类型" width="120">
              <template #default="{ row }">
                <el-tag>
                  {{ getSpecTypeText(row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="options" label="规格选项" min-width="200">
              <template #default="{ row }">
                <div class="spec-options">
                  <el-tag v-for="(option, index) in row.options" :key="index" size="small" style="margin-right: 5px; margin-bottom: 5px">
                    {{ option }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditSpec(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteSpec(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="参数模板">
          <div class="template-header">
            <el-button type="primary" @click="handleAddTemplate">新增参数模板</el-button>
          </div>

          <el-table :data="templateList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="模板名称" min-width="150" />
            <el-table-column prop="categoryName" label="适用类目" width="150" />
            <el-table-column prop="params" label="参数项" min-width="200">
              <template #default="{ row }">
                <div class="template-params">
                  <el-tag v-for="(param, index) in row.params" :key="index" size="small" style="margin-right: 5px; margin-bottom: 5px">
                    {{ param.name }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditTemplate(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteTemplate(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 规格编辑对话框 -->
    <el-dialog v-model="specDialogVisible" :title="specDialogTitle" width="600px">
      <el-form :model="specForm" label-width="120px">
        <el-form-item label="规格名称" required>
          <el-input v-model="specForm.name" placeholder="请输入规格名称" />
        </el-form-item>
        <el-form-item label="规格类型" required>
          <el-select v-model="specForm.type" placeholder="请选择规格类型" style="width: 100%">
            <el-option label="文本" :value="1" />
            <el-option label="数值" :value="2" />
            <el-option label="颜色" :value="3" />
            <el-option label="图片" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="规格选项">
          <el-tag v-for="(option, index) in specForm.options" :key="index" closable @close="removeSpecOption(index)" style="margin-right: 5px; margin-bottom: 5px">
            {{ option }}
          </el-tag>
          <el-input
            v-model="newSpecOption"
            placeholder="输入规格选项"
            @keyup.enter="addSpecOption"
            style="width: 200px; margin-left: 10px"
          />
          <el-button type="primary" size="small" @click="addSpecOption" style="margin-left: 10px">添加</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="specDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveSpec">确定</el-button>
      </template>
    </el-dialog>

    <!-- 参数模板编辑对话框 -->
    <el-dialog v-model="templateDialogVisible" :title="templateDialogTitle" width="600px">
      <el-form :model="templateForm" label-width="120px">
        <el-form-item label="模板名称" required>
          <el-input v-model="templateForm.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="适用类目" required>
          <el-select v-model="templateForm.categoryId" placeholder="请选择类目" style="width: 100%">
            <el-option v-for="category in categoryList" :key="category.id" :label="category.name" :value="category.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="参数项">
          <el-table :data="templateForm.params" border style="margin-bottom: 10px">
            <el-table-column prop="name" label="参数名称" width="150">
              <template #default="{ row, $index }">
                <el-input v-model="templateForm.params[$index].name" placeholder="参数名称" />
              </template>
            </el-table-column>
            <el-table-column prop="value" label="参数值" min-width="200">
              <template #default="{ row, $index }">
                <el-input v-model="templateForm.params[$index].value" placeholder="参数值" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ $index }">
                <el-button link type="danger" @click="removeParam($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" size="small" @click="addParam">添加参数项</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="templateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTemplate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const activeTab = ref('specs')
const specDialogVisible = ref(false)
const templateDialogVisible = ref(false)
const newSpecOption = ref('')

const specForm = reactive({
  id: 0,
  name: '',
  type: 1,
  options: [] as string[]
})

const templateForm = reactive({
  id: 0,
  name: '',
  categoryId: null,
  params: [] as { name: string; value: string }[]
})

const specList = ref([
  {
    id: 1,
    name: '颜色',
    type: 3,
    options: ['红色', '蓝色', '绿色']
  },
  {
    id: 2,
    name: '尺寸',
    type: 1,
    options: ['S', 'M', 'L', 'XL']
  },
  {
    id: 3,
    name: '重量',
    type: 2,
    options: ['500g', '1kg', '2kg']
  }
])

const templateList = ref([
  {
    id: 1,
    name: '手机参数模板',
    categoryName: '数码产品 > 手机',
    params: [
      { name: '屏幕尺寸', value: '' },
      { name: '处理器', value: '' },
      { name: '内存', value: '' },
      { name: '存储', value: '' }
    ]
  },
  {
    id: 2,
    name: '服装参数模板',
    categoryName: '服装 > 上衣',
    params: [
      { name: '材质', value: '' },
      { name: '尺码', value: '' },
      { name: '颜色', value: '' }
    ]
  }
])

const categoryList = ref([
  { id: 3, name: '苹果' },
  { id: 4, name: '香蕉' },
  { id: 6, name: '白菜' },
  { id: 9, name: '清洁用品' }
])

const specDialogTitle = computed(() => specForm.id ? '编辑规格' : '新增规格')
const templateDialogTitle = computed(() => templateForm.id ? '编辑参数模板' : '新增参数模板')

const handleAddSpec = () => {
  Object.assign(specForm, { id: 0, name: '', type: 1, options: [] })
  specDialogVisible.value = true
}

const handleEditSpec = (row: any) => {
  Object.assign(specForm, { ...row })
  specDialogVisible.value = true
}

const handleDeleteSpec = (id: number) => {
  ElMessageBox.confirm('确定要删除该规格吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleSaveSpec = () => {
  if (!specForm.name) {
    ElMessage.warning('请输入规格名称')
    return
  }
  specDialogVisible.value = false
  ElMessage.success('保存成功')
}

const addSpecOption = () => {
  if (newSpecOption.value.trim()) {
    specForm.options.push(newSpecOption.value.trim())
    newSpecOption.value = ''
  }
}

const removeSpecOption = (index: number) => {
  specForm.options.splice(index, 1)
}

const handleAddTemplate = () => {
  Object.assign(templateForm, { id: 0, name: '', categoryId: null, params: [] })
  templateDialogVisible.value = true
}

const handleEditTemplate = (row: any) => {
  Object.assign(templateForm, { ...row })
  templateDialogVisible.value = true
}

const handleDeleteTemplate = (id: number) => {
  ElMessageBox.confirm('确定要删除该参数模板吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleSaveTemplate = () => {
  if (!templateForm.name) {
    ElMessage.warning('请输入模板名称')
    return
  }
  templateDialogVisible.value = false
  ElMessage.success('保存成功')
}

const addParam = () => {
  templateForm.params.push({ name: '', value: '' })
}

const removeParam = (index: number) => {
  templateForm.params.splice(index, 1)
}

const getSpecTypeText = (type: number) => {
  const types: any = { 1: '文本', 2: '数值', 3: '颜色', 4: '图片' }
  return types[type] || '未知'
}

onMounted(() => {
  // 初始化数据
})
</script>

<style lang="scss" scoped>
.specs-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .specs-header,
  .template-header {
    margin-bottom: 20px;
  }

  .spec-options,
  .template-params {
    display: flex;
    flex-wrap: wrap;
  }
}
</style>