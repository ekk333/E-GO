<template>
  <div class="merchant-config-container">
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="入驻字段配置" name="fields">
          <div class="config-section">
            <div class="section-header">
              <span>入驻必填字段配置</span>
              <el-button type="primary" size="small" @click="handleAddField">添加字段</el-button>
            </div>
            <el-table :data="fieldList" border>
              <el-table-column prop="name" label="字段名称" width="200" />
              <el-table-column prop="code" label="字段编码" width="200" />
              <el-table-column prop="required" label="是否必填" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.required ? 'success' : 'info'">
                    {{ row.required ? '是' : '否' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="fieldType" label="字段类型" width="120" />
              <el-table-column prop="sort" label="排序" width="80" />
              <el-table-column label="操作" width="150">
                <template #default="{ row, $index }">
                  <el-button link type="primary" @click="handleEditField(row, $index)">编辑</el-button>
                  <el-button link type="danger" @click="handleDeleteField($index)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="资质材料配置" name="materials">
          <div class="config-section">
            <div class="section-header">
              <span>资质材料类型配置</span>
              <el-button type="primary" size="small" @click="handleAddMaterial">添加材料类型</el-button>
            </div>
            <el-table :data="materialList" border>
              <el-table-column prop="name" label="材料名称" width="250" />
              <el-table-column prop="required" label="是否必填" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.required ? 'success' : 'info'">
                    {{ row.required ? '是' : '否' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="allowTypes" label="允许格式" width="150" />
              <el-table-column prop="maxSize" label="最大大小 (MB)" width="120" />
              <el-table-column prop="sort" label="排序" width="80" />
              <el-table-column label="操作" width="150">
                <template #default="{ row, $index }">
                  <el-button link type="primary" @click="handleEditMaterial(row, $index)">编辑</el-button>
                  <el-button link type="danger" @click="handleDeleteMaterial($index)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="入驻通道设置" name="channel">
          <div class="config-section">
            <el-form label-width="150px">
              <el-form-item label="自主入驻通道">
                <el-switch
                  v-model="channelConfig.enabled"
                  active-text="开启"
                  inactive-text="关闭"
                />
              </el-form-item>
              <el-form-item label="入驻须知" v-if="channelConfig.enabled">
                <el-input
                  v-model="channelConfig.notice"
                  type="textarea"
                  :rows="6"
                  placeholder="请输入入驻须知内容"
                />
              </el-form-item>
              <el-form-item label="自动审核">
                <el-switch
                  v-model="channelConfig.autoAudit"
                  active-text="开启"
                  inactive-text="关闭"
                />
              </el-form-item>
              <el-form-item label="入驻欢迎语">
                <el-input
                  v-model="channelConfig.welcomeMessage"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入欢迎语"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveChannel">保存配置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 字段编辑对话框 -->
    <el-dialog v-model="fieldDialogVisible" :title="fieldDialogTitle" width="500px">
      <el-form :model="fieldForm" label-width="100px">
        <el-form-item label="字段名称" required>
          <el-input v-model="fieldForm.name" placeholder="请输入字段名称" />
        </el-form-item>
        <el-form-item label="字段编码" required>
          <el-input v-model="fieldForm.code" placeholder="请输入字段编码" />
        </el-form-item>
        <el-form-item label="是否必填" required>
          <el-radio-group v-model="fieldForm.required">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="字段类型" required>
          <el-select v-model="fieldForm.fieldType" placeholder="请选择字段类型">
            <el-option label="文本框" value="text" />
            <el-option label="文本域" value="textarea" />
            <el-option label="数字" value="number" />
            <el-option label="日期" value="date" />
            <el-option label="下拉选择" value="select" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" required>
          <el-input-number v-model="fieldForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fieldDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleFieldConfirm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 材料编辑对话框 -->
    <el-dialog v-model="materialDialogVisible" :title="materialDialogTitle" width="500px">
      <el-form :model="materialForm" label-width="100px">
        <el-form-item label="材料名称" required>
          <el-input v-model="materialForm.name" placeholder="请输入材料名称" />
        </el-form-item>
        <el-form-item label="是否必填" required>
          <el-radio-group v-model="materialForm.required">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="允许格式" required>
          <el-checkbox-group v-model="materialForm.allowTypes">
            <el-checkbox label="jpg">JPG</el-checkbox>
            <el-checkbox label="png">PNG</el-checkbox>
            <el-checkbox label="pdf">PDF</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="最大大小" required>
          <el-input-number v-model="materialForm.maxSize" :min="1" :max="20" />
        </el-form-item>
        <el-form-item label="排序" required>
          <el-input-number v-model="materialForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="materialDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleMaterialConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'

const activeTab = ref('fields')

const fieldList = ref([
  { name: '商家名称', code: 'merchant_name', required: true, fieldType: 'text', sort: 1 },
  { name: '联系人', code: 'contact_name', required: true, fieldType: 'text', sort: 2 },
  { name: '手机号', code: 'phone', required: true, fieldType: 'text', sort: 3 },
  { name: '经营地址', code: 'address', required: true, fieldType: 'textarea', sort: 4 }
])

const materialList = ref([
  { name: '营业执照', required: true, allowTypes: ['jpg', 'png'], maxSize: 5, sort: 1 },
  { name: '法人身份证', required: true, allowTypes: ['jpg', 'png'], maxSize: 5, sort: 2 },
  { name: '食品经营许可证', required: false, allowTypes: ['jpg', 'png', 'pdf'], maxSize: 10, sort: 3 }
])

const channelConfig = reactive({
  enabled: true,
  notice: '欢迎入驻 易购社区小店 平台，请确保提供的资料真实有效...',
  autoAudit: false,
  welcomeMessage: '恭喜您成功入驻 易购社区小店 平台！'
})

const fieldDialogVisible = ref(false)
const materialDialogVisible = ref(false)
const editingFieldIndex = ref(-1)
const editingMaterialIndex = ref(-1)

const fieldForm = reactive({
  name: '',
  code: '',
  required: true,
  fieldType: 'text',
  sort: 0
})

const materialForm = reactive({
  name: '',
  required: true,
  allowTypes: [] as string[],
  maxSize: 5,
  sort: 0
})

const fieldDialogTitle = computed(() => editingFieldIndex.value >= 0 ? '编辑字段' : '添加字段')
const materialDialogTitle = computed(() => editingMaterialIndex.value >= 0 ? '编辑材料' : '添加材料类型')

const handleAddField = () => {
  editingFieldIndex.value = -1
  Object.assign(fieldForm, { name: '', code: '', required: true, fieldType: 'text', sort: 0 })
  fieldDialogVisible.value = true
}

const handleEditField = (row: any, index: number) => {
  editingFieldIndex.value = index
  Object.assign(fieldForm, { ...row })
  fieldDialogVisible.value = true
}

const handleDeleteField = (index: number) => {
  fieldList.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const handleFieldConfirm = () => {
  if (editingFieldIndex.value >= 0) {
    Object.assign(fieldList.value[editingFieldIndex.value], fieldForm)
  } else {
    fieldList.value.push({ ...fieldForm })
  }
  fieldDialogVisible.value = false
  ElMessage.success('保存成功')
}

const handleAddMaterial = () => {
  editingMaterialIndex.value = -1
  Object.assign(materialForm, { name: '', required: true, allowTypes: [], maxSize: 5, sort: 0 })
  materialDialogVisible.value = true
}

const handleEditMaterial = (row: any, index: number) => {
  editingMaterialIndex.value = index
  Object.assign(materialForm, { ...row })
  materialDialogVisible.value = true
}

const handleDeleteMaterial = (index: number) => {
  materialList.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const handleMaterialConfirm = () => {
  if (editingMaterialIndex.value >= 0) {
    Object.assign(materialList.value[editingMaterialIndex.value], materialForm)
  } else {
    materialList.value.push({ ...materialForm })
  }
  materialDialogVisible.value = false
  ElMessage.success('保存成功')
}

const handleSaveChannel = () => {
  ElMessage.success('通道配置保存成功')
}
</script>

<style lang="scss" scoped>
.merchant-config-container {
  .config-section {
    padding: 10px 0;

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
  }
}
</style>
