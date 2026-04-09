<template>
  <div class="service-category-page">
    <el-card class="header-card">
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">新增分类</el-button>
      </div>
    </el-card>

    <el-card class="content-card">
      <el-table
        :data="serviceList"
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        default-expand-all
        stripe
      >
        <el-table-column prop="name" label="分类名称" min-width="200">
          <template #default="{ row }">
            <span class="category-name">
              <span v-if="row.icon" class="category-icon">{{ row.icon }}</span>
              {{ row.name }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'info'" size="small">
              {{ row.status ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button
              v-if="!row.children || row.children.length === 0"
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标emoji" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="1" :max="999" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="true">启用</el-radio>
            <el-radio :label="false">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface ServiceItem {
  id: number
  name: string
  icon?: string
  status: boolean
  sort: number
  children?: ServiceItem[]
}

const serviceList = ref<ServiceItem[]>([
  {
    id: 1,
    name: '体能教培',
    icon: '🏃',
    status: true,
    sort: 1,
    children: [
      { id: 11, name: '健身私教', icon: '', status: true, sort: 1 },
      { id: 12, name: '游泳培训', icon: '', status: true, sort: 2 },
      { id: 13, name: '球类培训', icon: '', status: true, sort: 3 },
      { id: 14, name: '瑜伽舞蹈', icon: '', status: true, sort: 4 }
    ]
  },
  {
    id: 2,
    name: '家政维护',
    icon: '🏠',
    status: true,
    sort: 2,
    children: [
      { id: 21, name: '家庭保洁', icon: '', status: true, sort: 1 },
      { id: 22, name: '家电维修', icon: '', status: true, sort: 2 },
      { id: 23, name: '管道疏通', icon: '', status: true, sort: 3 },
      { id: 24, name: '空调清洗', icon: '', status: true, sort: 4 },
      { id: 25, name: '水电维修', icon: '', status: true, sort: 5 },
      { id: 26, name: '家具安装', icon: '', status: true, sort: 6 }
    ]
  },
  {
    id: 3,
    name: '爱车养护',
    icon: '🚗',
    status: true,
    sort: 3,
    children: [
      { id: 31, name: '洗车美容', icon: '', status: true, sort: 1 },
      { id: 32, name: '保养维修', icon: '', status: true, sort: 2 },
      { id: 33, name: '汽车贴膜', icon: '', status: true, sort: 3 },
      { id: 34, name: '汽车改装', icon: '', status: true, sort: 4 },
      { id: 35, name: '车险理赔', icon: '', status: true, sort: 5 }
    ]
  },
  {
    id: 4,
    name: '家居装饰',
    icon: '🎨',
    status: true,
    sort: 4,
    children: [
      { id: 41, name: '室内装修', icon: '', status: true, sort: 1 },
      { id: 42, name: '软装设计', icon: '', status: true, sort: 2 },
      { id: 43, name: '窗帘定制', icon: '', status: true, sort: 3 },
      { id: 44, name: '智能家居', icon: '', status: true, sort: 4 }
    ]
  }
])

const dialogVisible = ref(false)
const dialogTitle = ref('新增分类')
const formRef = ref<FormInstance>()

const form = ref({
  id: 0,
  name: '',
  icon: '',
  sort: 1,
  status: true,
  parentId: null as number | null
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
}

const handleAdd = () => {
  dialogTitle.value = '新增分类'
  form.value = {
    id: 0,
    name: '',
    icon: '',
    sort: 1,
    status: true,
    parentId: null
  }
  dialogVisible.value = true
}

const handleEdit = (row: ServiceItem) => {
  dialogTitle.value = '编辑分类'
  form.value = {
    id: row.id,
    name: row.name,
    icon: row.icon || '',
    sort: row.sort,
    status: row.status,
    parentId: null
  }
  dialogVisible.value = true
}

const handleDelete = (row: ServiceItem) => {
  ElMessageBox.confirm('确定要删除该分类吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const remove = (list: ServiceItem[]) => {
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === row.id) {
          list.splice(i, 1)
          return true
        }
        if (list[i].children?.length && remove(list[i].children!)) {
          return true
        }
      }
      return false
    }
    remove(serviceList.value)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleSubmit = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      if (form.value.id === 0) {
        const newItem: ServiceItem = {
          id: Date.now(),
          name: form.value.name,
          icon: form.value.icon,
          sort: form.value.sort,
          status: form.value.status,
          children: []
        }
        serviceList.value.push(newItem)
        serviceList.value.sort((a, b) => a.sort - b.sort)
        ElMessage.success('新增成功')
      } else {
        const update = (list: ServiceItem[]): boolean => {
          for (const item of list) {
            if (item.id === form.value.id) {
              item.name = form.value.name
              item.icon = form.value.icon
              item.sort = form.value.sort
              item.status = form.value.status
              return true
            }
            if (item.children?.length && update(item.children)) {
              return true
            }
          }
          return false
        }
        update(serviceList.value)
        ElMessage.success('更新成功')
      }
      dialogVisible.value = false
    }
  })
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}
</script>

<style scoped>
.service-category-page {
  padding: 20px;
}

.header-card {
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.content-card {
  min-height: 500px;
}

.category-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-icon {
  font-size: 18px;
}
</style>