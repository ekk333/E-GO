import { defineStore } from 'pinia'
import { ref } from 'vue'

interface CategoryItem {
  id: number
  name: string
  icon?: string
  sort: number
  status: number
  level: number
  productCount?: number
  createTime: string
  children?: CategoryItem[]
}

export const useCategoryStore = defineStore('category', () => {
  const categoryList = ref<CategoryItem[]>([
    {
      id: 1,
      name: '生鲜果蔬',
      icon: '',
      sort: 1,
      status: 1,
      level: 1,
      productCount: 156,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 11, name: '新鲜水果', icon: '', sort: 1, status: 1, level: 2, productCount: 89, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 12, name: '海鲜水产', icon: '', sort: 2, status: 1, level: 2, productCount: 45, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 13, name: '肉类禽蛋', icon: '', sort: 3, status: 1, level: 2, productCount: 22, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 2,
      name: '油盐酱醋',
      icon: '',
      sort: 2,
      status: 1,
      level: 1,
      productCount: 234,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 21, name: '大米面粉', icon: '', sort: 1, status: 1, level: 2, productCount: 78, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 22, name: '食用油', icon: '', sort: 2, status: 1, level: 2, productCount: 56, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 23, name: '调味品', icon: '', sort: 3, status: 1, level: 2, productCount: 100, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 3,
      name: '日常快消',
      icon: '',
      sort: 3,
      status: 1,
      level: 1,
      productCount: 189,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 31, name: '饮料牛奶', icon: '', sort: 1, status: 1, level: 2, productCount: 67, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 32, name: '零食小吃', icon: '', sort: 2, status: 1, level: 2, productCount: 45, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 33, name: '纸品湿巾', icon: '', sort: 3, status: 1, level: 2, productCount: 77, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 4,
      name: '鞋服箱包',
      icon: '',
      sort: 4,
      status: 1,
      level: 1,
      productCount: 156,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 41, name: '男装', icon: '', sort: 1, status: 1, level: 2, productCount: 45, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 42, name: '女装', icon: '', sort: 2, status: 1, level: 2, productCount: 67, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 43, name: '鞋靴', icon: '', sort: 3, status: 1, level: 2, productCount: 28, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 44, name: '箱包', icon: '', sort: 4, status: 1, level: 2, productCount: 16, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 5,
      name: '家用电器',
      icon: '',
      sort: 5,
      status: 1,
      level: 1,
      productCount: 234,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 51, name: '厨房电器', icon: '', sort: 1, status: 1, level: 2, productCount: 78, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 52, name: '生活电器', icon: '', sort: 2, status: 1, level: 2, productCount: 56, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 53, name: '个护电器', icon: '', sort: 3, status: 1, level: 2, productCount: 100, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 6,
      name: '家居装饰',
      icon: '',
      sort: 6,
      status: 1,
      level: 1,
      productCount: 189,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 61, name: '家纺', icon: '', sort: 1, status: 1, level: 2, productCount: 67, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 62, name: '灯具', icon: '', sort: 2, status: 1, level: 2, productCount: 45, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 63, name: '装饰品', icon: '', sort: 3, status: 1, level: 2, productCount: 77, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 7,
      name: '建材五金',
      icon: '',
      sort: 7,
      status: 1,
      level: 1,
      productCount: 156,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 71, name: '基础建材', icon: '', sort: 1, status: 1, level: 2, productCount: 45, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 72, name: '五金工具', icon: '', sort: 2, status: 1, level: 2, productCount: 67, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 73, name: '电工电料', icon: '', sort: 3, status: 1, level: 2, productCount: 28, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 74, name: '安防用品', icon: '', sort: 4, status: 1, level: 2, productCount: 16, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 8,
      name: '厨卫套件',
      icon: '',
      sort: 8,
      status: 1,
      level: 1,
      productCount: 234,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 81, name: '厨房用品', icon: '', sort: 1, status: 1, level: 2, productCount: 78, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 82, name: '卫浴用品', icon: '', sort: 2, status: 1, level: 2, productCount: 56, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 83, name: '清洁用品', icon: '', sort: 3, status: 1, level: 2, productCount: 100, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    }
  ])

  const addCategory = (parentId: number | null, category: Omit<CategoryItem, 'id' | 'children' | 'productCount' | 'createTime'>) => {
    const newCategory: CategoryItem = {
      ...category,
      id: Date.now(),
      productCount: 0,
      createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-'),
      children: []
    }

    if (!parentId) {
      newCategory.level = 1
      categoryList.value.push(newCategory)
      categoryList.value.sort((a, b) => a.sort - b.sort)
    } else {
      const addToParent = (list: CategoryItem[]): boolean => {
        for (const item of list) {
          if (item.id === parentId) {
            newCategory.level = (item.level || 1) + 1
            if (!item.children) item.children = []
            item.children.push(newCategory)
            item.children.sort((a, b) => a.sort - b.sort)
            return true
          }
          if (item.children?.length && addToParent(item.children)) {
            return true
          }
        }
        return false
      }
      addToParent(categoryList.value)
    }

    // 同步到其他端
    syncCategoriesToOtherEnds()

    return newCategory
  }

  const updateCategory = (id: number, updates: Partial<CategoryItem>) => {
    const update = (list: CategoryItem[]): boolean => {
      for (const item of list) {
        if (item.id === id) {
          Object.assign(item, updates)
          return true
        }
        if (item.children?.length && update(item.children)) {
          return true
        }
      }
      return false
    }
    update(categoryList.value)

    // 同步到其他端
    syncCategoriesToOtherEnds()
  }

  const deleteCategory = (id: number) => {
    const remove = (list: CategoryItem[]): boolean => {
      for (let i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          list.splice(i, 1)
          return true
        }
        if (list[i].children?.length && remove(list[i].children)) {
          return true
        }
      }
      return false
    }
    remove(categoryList.value)

    // 同步到其他端
    syncCategoriesToOtherEnds()
  }

  const syncCategoriesToOtherEnds = () => {
    // 模拟数据同步到超级后台和小程序端
    console.log('同步类目数据到其他端:', categoryList.value)
    // 实际项目中，这里应该通过 API 调用将数据同步到其他端
    
    // 同步到小程序端（模拟）
    try {
      // 这里应该调用实际的 API 来同步数据
      // 模拟将数据保存到本地存储，供小程序端使用
      const merchantCategories = categoryList.value.flatMap(cat => {
        const baseCategory = { id: cat.id, name: cat.name, sort: cat.sort, productCount: cat.productCount || 0 }
        if (cat.children && cat.children.length > 0) {
          return [baseCategory, ...cat.children.map(child => ({
            id: child.id, 
            name: child.name, 
            sort: child.sort, 
            productCount: child.productCount || 0
          }))]
        }
        return [baseCategory]
      })
      
      // 这里只是模拟，实际项目中应该通过 API 同步
      console.log('同步到小程序端的类目数据:', merchantCategories)
    } catch (e) {
      console.error('同步到小程序端失败:', e)
    }
  }

  return {
    categoryList,
    addCategory,
    updateCategory,
    deleteCategory,
    syncCategoriesToOtherEnds
  }
})