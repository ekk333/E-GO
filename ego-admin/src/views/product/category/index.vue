<template>
  <div class="category-container">
    <el-card>
      <div class="section-header">
        <span>全局类目管理</span>
        <el-button type="primary" @click="handleAddCategory">新增类目</el-button>
      </div>

      <div class="category-tree">
        <el-tree
          :data="categoryTree"
          :props="treeProps"
          :expand-on-click-node="false"
          node-key="id"
          ref="categoryTreeRef"
        >
          <template #default="{ node, data }">
            <div class="tree-node">
              <span class="node-name">{{ data.name }}</span>
              <span class="node-actions">
                <el-button link type="primary" size="small" @click="handleEditCategory(data)">编辑</el-button>
                <el-button link type="success" size="small" @click="handleAddSubCategory(data)">添加子类目</el-button>
                <el-button link type="danger" size="small" @click="handleDeleteCategory(data.id, node.level)" v-if="node.level > 1">删除</el-button>
              </span>
            </div>
          </template>
        </el-tree>
      </div>

      <el-card v-if="selectedCategory" class="category-detail" style="margin-top: 20px">
        <template #header>
          <span>{{ selectedCategory.name }} - 详细配置</span>
        </template>
        
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息">
            <el-form :model="categoryForm" label-width="120px">
              <el-form-item label="类目名称" required>
                <el-input v-model="categoryForm.name" placeholder="请输入类目名称" />
              </el-form-item>
              <el-form-item label="类目图标">
                <el-upload
                  class="avatar-uploader"
                  action="#"
                  :show-file-list="false"
                  :on-change="handleIconUpload"
                  :auto-upload="false"
                >
                  <img v-if="categoryForm.icon" :src="categoryForm.icon" class="avatar" />
                  <el-button v-else type="primary" size="small">上传图标</el-button>
                </el-upload>
              </el-form-item>
              <el-form-item label="类目状态">
                <el-switch v-model="categoryForm.status" active-text="启用" inactive-text="禁用" />
              </el-form-item>
              <el-form-item label="排序">
                <el-input-number v-model="categoryForm.sort" :min="0" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveCategory">保存</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="权限设置">
            <el-form :model="permissionForm" label-width="120px">
              <el-form-item label="商家使用权限">
                <el-checkbox-group v-model="permissionForm.merchantPermission">
                  <el-checkbox label="all">所有商家</el-checkbox>
                  <el-checkbox label="selected">指定商家</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="全民团长推广" v-if="permissionForm.merchantPermission.includes('all')">
                <el-switch v-model="permissionForm.promotionEnabled" active-text="启用" inactive-text="禁用" />
              </el-form-item>
              <el-form-item label="违禁类目">
                <el-switch v-model="permissionForm.prohibited" active-text="是" inactive-text="否" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSavePermission">保存权限</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="关联设置">
            <el-form :model="relationForm" label-width="120px">
              <el-form-item label="关联规格">
                <el-select
                  v-model="relationForm.specs"
                  multiple
                  placeholder="请选择关联规格"
                  style="width: 100%"
                >
                  <el-option v-for="spec in specList" :key="spec.id" :label="spec.name" :value="spec.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="运费模板">
                <el-select
                  v-model="relationForm.shippingTemplate"
                  placeholder="请选择运费模板"
                  style="width: 100%"
                >
                  <el-option v-for="template in shippingTemplates" :key="template.id" :label="template.name" :value="template.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="推广佣金比例">
                <el-input-number v-model="relationForm.commissionRate" :min="0" :max="100" :precision="2" />
                <span style="margin-left: 10px">%</span>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveRelation">保存关联</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </el-card>

    <!-- 类目编辑对话框 -->
    <el-dialog v-model="categoryDialogVisible" :title="categoryDialogTitle" width="600px">
      <el-form :model="categoryForm" label-width="120px">
        <el-form-item label="类目名称" required>
          <el-input v-model="categoryForm.name" placeholder="请输入类目名称" />
        </el-form-item>
        <el-form-item label="父类目">
          <el-select v-model="categoryForm.parentId" placeholder="请选择父类目" style="width: 100%">
            <el-option label="无（一级类目）" :value="0" />
            <el-option v-for="cat in parentCategories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="类目图标">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :on-change="handleIconUpload"
            :auto-upload="false"
          >
            <img v-if="categoryForm.icon" :src="categoryForm.icon" class="avatar" />
            <el-button v-else type="primary" size="small">上传图标</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="类目状态">
          <el-switch v-model="categoryForm.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="categoryForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveCategory">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const categoryTreeRef = ref<any>(null)
const categoryDialogVisible = ref(false)
const selectedCategory = ref<any>(null)
const activeTab = ref('basic')

const categoryForm = reactive({
  id: 0,
  name: '',
  parentId: 0,
  icon: '',
  status: true,
  sort: 0
})

const permissionForm = reactive({
  merchantPermission: ['all'],
  promotionEnabled: false,
  prohibited: false
})

const relationForm = reactive({
  specs: [] as number[],
  shippingTemplate: null,
  commissionRate: 0
})

const categoryTree = ref([
    {
      id: 1,
      name: '生鲜果蔬',
      icon: '',
      status: true,
      sort: 1,
      children: [
        {
          id: 11,
          name: '新鲜水果',
          icon: '',
          status: true,
          sort: 1,
          children: [
            { id: 111, name: '苹果', icon: '', status: true, sort: 1 },
            { id: 112, name: '香蕉', icon: '', status: true, sort: 2 },
            { id: 113, name: '橙子', icon: '', status: true, sort: 3 }
          ]
        },
        {
          id: 12,
          name: '海鲜水产',
          icon: '',
          status: true,
          sort: 2,
          children: [
            { id: 121, name: '鱼类', icon: '', status: true, sort: 1 },
            { id: 122, name: '虾类', icon: '', status: true, sort: 2 },
            { id: 123, name: '蟹类', icon: '', status: true, sort: 3 }
          ]
        },
        {
          id: 13,
          name: '肉类禽蛋',
          icon: '',
          status: true,
          sort: 3,
          children: [
            { id: 131, name: '猪肉', icon: '', status: true, sort: 1 },
            { id: 132, name: '牛肉', icon: '', status: true, sort: 2 },
            { id: 133, name: '鸡蛋', icon: '', status: true, sort: 3 }
          ]
        }
      ]
    },
    {
      id: 2,
      name: '油盐酱醋',
      icon: '',
      status: true,
      sort: 2,
      children: [
        {
          id: 21,
          name: '大米面粉',
          icon: '',
          status: true,
          sort: 1,
          children: [
            { id: 211, name: '大米', icon: '', status: true, sort: 1 },
            { id: 212, name: '面粉', icon: '', status: true, sort: 2 }
          ]
        },
        {
          id: 22,
          name: '食用油',
          icon: '',
          status: true,
          sort: 2,
          children: [
            { id: 221, name: '花生油', icon: '', status: true, sort: 1 },
            { id: 222, name: '菜籽油', icon: '', status: true, sort: 2 }
          ]
        },
        {
          id: 23,
          name: '调味品',
          icon: '',
          status: true,
          sort: 3,
          children: [
            { id: 231, name: '酱油', icon: '', status: true, sort: 1 },
            { id: 232, name: '醋', icon: '', status: true, sort: 2 },
            { id: 233, name: '盐', icon: '', status: true, sort: 3 }
          ]
        }
      ]
    },
    {
      id: 3,
      name: '日常快消',
      icon: '',
      status: true,
      sort: 3,
      children: [
        {
          id: 31,
          name: '饮料牛奶',
          icon: '',
          status: true,
          sort: 1,
          children: [
            { id: 311, name: '碳酸饮料', icon: '', status: true, sort: 1 },
            { id: 312, name: '牛奶', icon: '', status: true, sort: 2 }
          ]
        },
        {
          id: 32,
          name: '零食小吃',
          icon: '',
          status: true,
          sort: 2,
          children: [
            { id: 321, name: '坚果', icon: '', status: true, sort: 1 },
            { id: 322, name: '饼干', icon: '', status: true, sort: 2 }
          ]
        },
        {
          id: 33,
          name: '纸品湿巾',
          icon: '',
          status: true,
          sort: 3,
          children: [
            { id: 331, name: '纸巾', icon: '', status: true, sort: 1 },
            { id: 332, name: '湿巾', icon: '', status: true, sort: 2 }
          ]
        }
      ]
    },
    {
      id: 4,
      name: '鞋服箱包',
      icon: '',
      status: true,
      sort: 4,
      children: [
        {
          id: 41,
          name: '男装',
          icon: '',
          status: true,
          sort: 1,
          children: []
        },
        {
          id: 42,
          name: '女装',
          icon: '',
          status: true,
          sort: 2,
          children: []
        },
        {
          id: 43,
          name: '鞋靴',
          icon: '',
          status: true,
          sort: 3,
          children: []
        },
        {
          id: 44,
          name: '箱包',
          icon: '',
          status: true,
          sort: 4,
          children: []
        }
      ]
    },
    {
      id: 5,
      name: '家用电器',
      icon: '',
      status: true,
      sort: 5,
      children: [
        {
          id: 51,
          name: '厨房电器',
          icon: '',
          status: true,
          sort: 1,
          children: []
        },
        {
          id: 52,
          name: '生活电器',
          icon: '',
          status: true,
          sort: 2,
          children: []
        },
        {
          id: 53,
          name: '个护电器',
          icon: '',
          status: true,
          sort: 3,
          children: []
        }
      ]
    },
    {
      id: 6,
      name: '家居装饰',
      icon: '',
      status: true,
      sort: 6,
      children: [
        {
          id: 61,
          name: '家纺',
          icon: '',
          status: true,
          sort: 1,
          children: []
        },
        {
          id: 62,
          name: '灯具',
          icon: '',
          status: true,
          sort: 2,
          children: []
        },
        {
          id: 63,
          name: '装饰品',
          icon: '',
          status: true,
          sort: 3,
          children: []
        }
      ]
    },
    {
      id: 7,
      name: '建材五金',
      icon: '',
      status: true,
      sort: 7,
      children: [
        {
          id: 71,
          name: '基础建材',
          icon: '',
          status: true,
          sort: 1,
          children: []
        },
        {
          id: 72,
          name: '五金工具',
          icon: '',
          status: true,
          sort: 2,
          children: []
        },
        {
          id: 73,
          name: '电工电料',
          icon: '',
          status: true,
          sort: 3,
          children: []
        },
        {
          id: 74,
          name: '安防用品',
          icon: '',
          status: true,
          sort: 4,
          children: []
        }
      ]
    },
    {
      id: 8,
      name: '厨卫套件',
      icon: '',
      status: true,
      sort: 8,
      children: [
        {
          id: 81,
          name: '厨房用品',
          icon: '',
          status: true,
          sort: 1,
          children: []
        },
        {
          id: 82,
          name: '卫浴用品',
          icon: '',
          status: true,
          sort: 2,
          children: []
        },
        {
          id: 83,
          name: '清洁用品',
          icon: '',
          status: true,
          sort: 3,
          children: []
        }
      ]
    }
  ])

const treeProps = {
  children: 'children',
  label: 'name'
}

const parentCategories = computed(() => {
  const parents: any[] = []
  const traverse = (nodes: any[], level: number) => {
    nodes.forEach(node => {
      if (level < 2) {
        parents.push(node)
        if (node.children) {
          traverse(node.children, level + 1)
        }
      }
    })
  }
  traverse(categoryTree.value, 0)
  return parents
})

const specList = ref([
  { id: 1, name: '重量' },
  { id: 2, name: '颜色' },
  { id: 3, name: '尺寸' }
])

const shippingTemplates = ref([
  { id: 1, name: '默认模板' },
  { id: 2, name: '生鲜模板' }
])

const categoryDialogTitle = computed(() => categoryForm.id ? '编辑类目' : '新增类目')

const handleAddCategory = () => {
  Object.assign(categoryForm, { id: 0, name: '', parentId: 0, icon: '', status: true, sort: 0 })
  categoryDialogVisible.value = true
}

const handleAddSubCategory = (parent: any) => {
  Object.assign(categoryForm, { id: 0, name: '', parentId: parent.id, icon: '', status: true, sort: 0 })
  categoryDialogVisible.value = true
}

const handleEditCategory = (data: any) => {
  Object.assign(categoryForm, { ...data })
  selectedCategory.value = { ...data }
  activeTab.value = 'basic'
}

const handleDeleteCategory = (id: number, level: number) => {
  ElMessageBox.confirm('确定要删除该类目吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleIconUpload = (file: any) => {
  categoryForm.icon = URL.createObjectURL(file.raw)
}

const handleSaveCategory = () => {
  if (!categoryForm.name) {
    ElMessage.warning('请输入类目名称')
    return
  }

  // 模拟 API 调用
  const saveCategory = async () => {
    try {
      // 这里应该调用实际的 API
      // const response = await post('/api/category/save', categoryForm)
      
      // 模拟保存成功
      if (categoryForm.id) {
        // 编辑模式
        const updateNode = (nodes: any[]) => {
          for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].id === categoryForm.id) {
              nodes[i] = { ...nodes[i], ...categoryForm }
              return true
            }
            if (nodes[i].children && updateNode(nodes[i].children)) {
              return true
            }
          }
          return false
        }
        updateNode(categoryTree.value)
      } else {
        // 新增模式
        const newCategory = {
          ...categoryForm,
          id: Date.now(),
          children: []
        }
        
        if (categoryForm.parentId === 0) {
          // 一级类目
          categoryTree.value.push(newCategory)
          categoryTree.value.sort((a, b) => a.sort - b.sort)
        } else {
          // 子类目
          const addToParent = (nodes: any[]) => {
            for (const node of nodes) {
              if (node.id === categoryForm.parentId) {
                if (!node.children) node.children = []
                node.children.push(newCategory)
                node.children.sort((a, b) => a.sort - b.sort)
                return true
              }
              if (node.children && addToParent(node.children)) {
                return true
              }
            }
            return false
          }
          addToParent(categoryTree.value)
        }
      }
      
      categoryDialogVisible.value = false
      ElMessage.success('保存成功')
      
      // 同步到其他端（模拟）
      syncCategoriesToOtherEnds()
    } catch (error) {
      ElMessage.error('保存失败，请稍后重试')
    }
  }
  
  saveCategory()
}

const syncCategoriesToOtherEnds = () => {
  // 模拟数据同步到商家端和小程序端
  console.log('同步类目数据到其他端:', categoryTree.value)
  // 实际项目中，这里应该通过 API 调用将数据同步到其他端
}

const handleSavePermission = () => {
  ElMessage.success('权限设置保存成功')
}

const handleSaveRelation = () => {
  ElMessage.success('关联设置保存成功')
}

onMounted(() => {
  if (categoryTree.value.length > 0) {
    selectedCategory.value = { ...categoryTree.value[0] }
  }
})
</script>

<style lang="scss" scoped>
.category-container {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .category-tree {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    padding: 10px;
    min-height: 300px;
  }

  .tree-node {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;

    .node-name {
      flex: 1;
    }

    .node-actions {
      display: flex;
      gap: 10px;
    }
  }

  .category-detail {
    margin-top: 20px;
  }

  .avatar-uploader .avatar {
    width: 48px;
    height: 48px;
    border-radius: 4px;
  }
}
</style>
