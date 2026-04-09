import { ref, computed } from 'vue'

interface Category {
  id: number
  name: string
  parentId: number
  parentName?: string
  sort: number
  status: number
  productCount: number
  createTime: string
  children?: Category[]
}

const categories = ref<Category[]>([
  {
    id: 1,
    name: '生鲜果蔬',
    parentId: 0,
    sort: 1,
    status: 1,
    productCount: 156,
    createTime: '2024-01-01 10:00:00',
    children: [
      {
        id: 11,
        name: '新鲜水果',
        parentId: 1,
        parentName: '生鲜果蔬',
        sort: 1,
        status: 1,
        productCount: 89,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: 12,
        name: '海鲜水产',
        parentId: 1,
        parentName: '生鲜果蔬',
        sort: 2,
        status: 1,
        productCount: 45,
        createTime: '2024-01-01 10:00:00'
      }
    ]
  },
  {
    id: 2,
    name: '油盐酱醋',
    parentId: 0,
    sort: 2,
    status: 1,
    productCount: 234,
    createTime: '2024-01-01 10:00:00',
    children: [
      {
        id: 21,
        name: '大米面粉',
        parentId: 2,
        parentName: '油盐酱醋',
        sort: 1,
        status: 1,
        productCount: 78,
        createTime: '2024-01-01 10:00:00'
      }
    ]
  },
  {
    id: 3,
    name: '日常快消',
    parentId: 0,
    sort: 3,
    status: 0,
    productCount: 189,
    createTime: '2024-01-01 10:00:00'
  }
])

// 扁平化分类数据（用于选择器）
const flattenedCategories = computed(() => {
  const flatten = (cats: Category[]): Category[] => {
    return cats.flatMap(cat => {
      const base = [cat]
      if (cat.children && cat.children.length > 0) {
        return [...base, ...flatten(cat.children)]
      }
      return base
    })
  }
  return flatten(categories.value)
})

// 一级分类选项
const parentCategoryOptions = computed(() => {
  return categories.value.filter(cat => cat.parentId === 0)
})

// 所有分类选项（用于选择器）
const allCategoryOptions = computed(() => {
  return flattenedCategories.value.map(cat => ({
    id: cat.id,
    name: cat.name
  }))
})

// 添加分类
const addCategory = (category: Omit<Category, 'id' | 'productCount' | 'createTime' | 'children'>) => {
  const newCategory: Category = {
    ...category,
    id: Date.now(),
    productCount: 0,
    createTime: new Date().toLocaleString('zh-CN'),
    children: []
  }
  
  if (category.parentId === 0) {
    // 一级分类
    categories.value.push(newCategory)
    categories.value.sort((a, b) => a.sort - b.sort)
  } else {
    // 子分类
    const addToParent = (cats: Category[]): boolean => {
      for (const cat of cats) {
        if (cat.id === category.parentId) {
          if (!cat.children) cat.children = []
          cat.children.push(newCategory)
          cat.children.sort((a, b) => a.sort - b.sort)
          return true
        }
        if (cat.children && addToParent(cat.children)) {
          return true
        }
      }
      return false
    }
    addToParent(categories.value)
  }
  
  return newCategory
}

// 更新分类
const updateCategory = (id: number, updates: Partial<Category>) => {
  const update = (cats: Category[]): boolean => {
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === id) {
        cats[i] = { ...cats[i], ...updates }
        return true
      }
      if (cats[i].children && update(cats[i].children)) {
        return true
      }
    }
    return false
  }
  return update(categories.value)
}

// 删除分类
const deleteCategory = (id: number) => {
  const remove = (cats: Category[]): boolean => {
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === id) {
        cats.splice(i, 1)
        return true
      }
      if (cats[i].children && remove(cats[i].children)) {
        return true
      }
    }
    return false
  }
  return remove(categories.value)
}

// 切换分类状态
const toggleCategoryStatus = (id: number, status: number) => {
  const updateStatus = (cats: Category[]): boolean => {
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === id) {
        cats[i].status = status
        return true
      }
      if (cats[i].children && updateStatus(cats[i].children)) {
        return true
      }
    }
    return false
  }
  return updateStatus(categories.value)
}

export function useCategoryStore() {
  return {
    categories,
    flattenedCategories,
    parentCategoryOptions,
    allCategoryOptions,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus
  }
}
