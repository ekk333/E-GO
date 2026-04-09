import { defineStore } from 'pinia'
import { ref } from 'vue'

interface ServiceItem {
  id: number
  name: string
  icon?: string
  status: boolean
  sort: number
  children?: ServiceItem[]
}

export const useServiceCategoryStore = defineStore('serviceCategory', () => {
  const serviceList = ref<ServiceItem[]>([
    {
      id: 1,
      name: '体能教培',
      icon: '🏃',
      status: true,
      sort: 1,
      children: [
        { id: 11, name: '健身私教', icon: '', status: true, sort: 1, children: [] },
        { id: 12, name: '游泳培训', icon: '', status: true, sort: 2, children: [] },
        { id: 13, name: '球类培训', icon: '', status: true, sort: 3, children: [] },
        { id: 14, name: '瑜伽舞蹈', icon: '', status: true, sort: 4, children: [] }
      ]
    },
    {
      id: 2,
      name: '家政维护',
      icon: '🏠',
      status: true,
      sort: 2,
      children: [
        { id: 21, name: '家庭保洁', icon: '', status: true, sort: 1, children: [] },
        { id: 22, name: '家电维修', icon: '', status: true, sort: 2, children: [] },
        { id: 23, name: '管道疏通', icon: '', status: true, sort: 3, children: [] },
        { id: 24, name: '空调清洗', icon: '', status: true, sort: 4, children: [] },
        { id: 25, name: '水电维修', icon: '', status: true, sort: 5, children: [] },
        { id: 26, name: '家具安装', icon: '', status: true, sort: 6, children: [] }
      ]
    },
    {
      id: 3,
      name: '爱车养护',
      icon: '🚗',
      status: true,
      sort: 3,
      children: [
        { id: 31, name: '洗车美容', icon: '', status: true, sort: 1, children: [] },
        { id: 32, name: '保养维修', icon: '', status: true, sort: 2, children: [] },
        { id: 33, name: '汽车贴膜', icon: '', status: true, sort: 3, children: [] },
        { id: 34, name: '汽车改装', icon: '', status: true, sort: 4, children: [] },
        { id: 35, name: '车险理赔', icon: '', status: true, sort: 5, children: [] }
      ]
    },
    {
      id: 4,
      name: '家居装饰',
      icon: '🎨',
      status: true,
      sort: 4,
      children: [
        { id: 41, name: '室内装修', icon: '', status: true, sort: 1, children: [] },
        { id: 42, name: '软装设计', icon: '', status: true, sort: 2, children: [] },
        { id: 43, name: '窗帘定制', icon: '', status: true, sort: 3, children: [] },
        { id: 44, name: '智能家居', icon: '', status: true, sort: 4, children: [] }
      ]
    }
  ])

  return {
    serviceList
  }
})