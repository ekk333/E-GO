import { defineStore } from 'pinia'
import { ref } from 'vue'

interface ServiceItem {
  id: number
  name: string
  icon?: string
  sort: number
  status: number
  level: number
  serviceCount?: number
  createTime: string
  children?: ServiceItem[]
}

export const useServiceCategoryStore = defineStore('serviceCategory', () => {
  const serviceList = ref<ServiceItem[]>([
    {
      id: 1,
      name: '体能教培',
      icon: '🏃',
      sort: 1,
      status: 1,
      level: 1,
      serviceCount: 45,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 11, name: '健身私教', icon: '', sort: 1, status: 1, level: 2, serviceCount: 15, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 12, name: '游泳培训', icon: '', sort: 2, status: 1, level: 2, serviceCount: 12, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 13, name: '球类培训', icon: '', sort: 3, status: 1, level: 2, serviceCount: 10, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 14, name: '瑜伽舞蹈', icon: '', sort: 4, status: 1, level: 2, serviceCount: 8, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 2,
      name: '家政维护',
      icon: '🏠',
      sort: 2,
      status: 1,
      level: 1,
      serviceCount: 89,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 21, name: '家庭保洁', icon: '', sort: 1, status: 1, level: 2, serviceCount: 25, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 22, name: '家电维修', icon: '', sort: 2, status: 1, level: 2, serviceCount: 20, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 23, name: '管道疏通', icon: '', sort: 3, status: 1, level: 2, serviceCount: 15, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 24, name: '空调清洗', icon: '', sort: 4, status: 1, level: 2, serviceCount: 12, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 25, name: '水电维修', icon: '', sort: 5, status: 1, level: 2, serviceCount: 10, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 26, name: '家具安装', icon: '', sort: 6, status: 1, level: 2, serviceCount: 7, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 3,
      name: '爱车养护',
      icon: '🚗',
      sort: 3,
      status: 1,
      level: 1,
      serviceCount: 56,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 31, name: '洗车美容', icon: '', sort: 1, status: 1, level: 2, serviceCount: 18, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 32, name: '保养维修', icon: '', sort: 2, status: 1, level: 2, serviceCount: 15, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 33, name: '汽车贴膜', icon: '', sort: 3, status: 1, level: 2, serviceCount: 10, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 34, name: '汽车改装', icon: '', sort: 4, status: 1, level: 2, serviceCount: 8, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 35, name: '车险理赔', icon: '', sort: 5, status: 1, level: 2, serviceCount: 5, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    },
    {
      id: 4,
      name: '家居装饰',
      icon: '🎨',
      sort: 4,
      status: 1,
      level: 1,
      serviceCount: 34,
      createTime: '2024-01-01 10:00:00',
      children: [
        { id: 41, name: '室内装修', icon: '', sort: 1, status: 1, level: 2, serviceCount: 12, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 42, name: '软装设计', icon: '', sort: 2, status: 1, level: 2, serviceCount: 10, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 43, name: '窗帘定制', icon: '', sort: 3, status: 1, level: 2, serviceCount: 7, createTime: '2024-01-01 10:00:00', children: [] },
        { id: 44, name: '智能家居', icon: '', sort: 4, status: 1, level: 2, serviceCount: 5, createTime: '2024-01-01 10:00:00', children: [] }
      ]
    }
  ])

  const addService = (parentId: number | null, service: Omit<ServiceItem, 'id' | 'children' | 'serviceCount' | 'createTime'>) => {
    const newService: ServiceItem = {
      ...service,
      id: Date.now(),
      serviceCount: 0,
      createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-'),
      children: []
    }

    if (!parentId) {
      newService.level = 1
      serviceList.value.push(newService)
      serviceList.value.sort((a, b) => a.sort - b.sort)
    } else {
      const addToParent = (list: ServiceItem[]): boolean => {
        for (const item of list) {
          if (item.id === parentId) {
            newService.level = (item.level || 1) + 1
            if (!item.children) item.children = []
            item.children.push(newService)
            item.children.sort((a, b) => a.sort - b.sort)
            return true
          }
          if (item.children?.length && addToParent(item.children)) {
            return true
          }
        }
        return false
      }
      addToParent(serviceList.value)
    }

    return newService
  }

  const updateService = (id: number, updates: Partial<ServiceItem>) => {
    const update = (list: ServiceItem[]): boolean => {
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
    update(serviceList.value)
  }

  const deleteService = (id: number) => {
    const remove = (list: ServiceItem[]): boolean => {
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
    remove(serviceList.value)
  }

  return {
    serviceList,
    addService,
    updateService,
    deleteService
  }
})