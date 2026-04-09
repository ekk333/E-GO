import request from '../utils/request'

export interface Product {
  id: number
  merchantId: number
  name: string
  description: string
  categoryId: number
  price: number
  originalPrice?: number
  stock: number
  images: string[]
  status: string
  isFeatured: boolean
  viewCount: number
  saleCount: number
  supportDineIn: boolean
  supportPickup: boolean
  supportDelivery: boolean
  createdAt: string
  updatedAt: string
}

export interface PublishedProductsResponse {
  list: Product[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  syncTime: string
}

export interface ProductUpdateTime {
  updatedAt: string
}

export interface PublishProductData {
  categoryId: number
  name: string
  subtitle?: string
  description?: string
  brandId?: number
  origin?: string
  price: number
  originalPrice?: number
  stock: number
  code?: string
  images?: string[]
  detailImages?: string[]
  supportDineIn?: boolean
  supportPickup?: boolean
  supportDelivery?: boolean
  presellEnabled?: boolean
  presellDeliveryTime?: string
  promotionEnabled?: boolean
  groupPrice?: number
  groupPeople?: number
  publishType: number
  publishTime?: string
}

export const publishProduct = (data: PublishProductData): Promise<Product> => {
  return request.post('/product', data)
}

export const getPublishedProducts = (params?: {
  page?: number
  pageSize?: number
  lastSyncTime?: string
}): Promise<PublishedProductsResponse> => {
  return request.get('/product/published/list', { params })
}

export const getProductUpdateTime = (id: number): Promise<ProductUpdateTime> => {
  return request.get(`/product/${id}/update-time`)
}

export const syncProducts = async (
  lastSyncTime?: string,
  maxRetries: number = 3,
  retryDelay: number = 2000
): Promise<PublishedProductsResponse> => {
  let lastError: Error | null = null

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await getPublishedProducts({
        lastSyncTime,
        pageSize: 50
      })
      console.log(`[商品同步] 第${i + 1}次尝试成功, 获取${response.list.length}个商品`)
      return response
    } catch (error) {
      lastError = error as Error
      console.warn(`[商品同步] 第${i + 1}次尝试失败:`, error)
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, retryDelay * (i + 1)))
      }
    }
  }

  console.error('[商品同步] 全部重试失败:', lastError)
  throw lastError
}
