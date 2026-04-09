import { ref, computed } from 'vue'

interface MerchantAccount {
  id: number
  accountName: string
  phone: string
  accountType: number // 1: 主账户, 2: 子账户, 3: 员工账户
  merchantId: number
  merchantName: string
  status: number // 0: 禁用, 1: 启用
  createTime: string
  lastLoginTime: string
  remark?: string
}

interface LoginLog {
  id: number
  accountId: number
  accountName: string
  loginTime: string
  loginIP: string
  loginAddress: string
  device: string
  status: number // 0: 失败, 1: 成功
}

const merchantAccounts = ref<MerchantAccount[]>([
  {
    id: 1,
    accountName: '张三',
    phone: '13800138000',
    accountType: 1,
    merchantId: 1,
    merchantName: '某某社区超市',
    status: 1,
    createTime: '2024-01-01 10:00:00',
    lastLoginTime: '2024-01-20 09:30:00'
  },
  {
    id: 2,
    accountName: '李四',
    phone: '13900139000',
    accountType: 2,
    merchantId: 1,
    merchantName: '某某社区超市',
    status: 1,
    createTime: '2024-01-02 14:30:00',
    lastLoginTime: '2024-01-19 16:20:00'
  },
  {
    id: 3,
    accountName: '王五',
    phone: '13700137000',
    accountType: 3,
    merchantId: 2,
    merchantName: '便利小店',
    status: 0,
    createTime: '2024-01-03 09:15:00',
    lastLoginTime: '2024-01-18 11:45:00'
  }
])

const loginLogs = ref<LoginLog[]>([
  {
    id: 1,
    accountId: 1,
    accountName: '张三',
    loginTime: '2024-01-20 09:30:00',
    loginIP: '192.168.1.100',
    loginAddress: '北京市朝阳区',
    device: 'Chrome 浏览器',
    status: 1
  },
  {
    id: 2,
    accountId: 2,
    accountName: '李四',
    loginTime: '2024-01-19 16:20:00',
    loginIP: '192.168.1.101',
    loginAddress: '北京市海淀区',
    device: 'Safari 浏览器',
    status: 1
  },
  {
    id: 3,
    accountId: 3,
    accountName: '王五',
    loginTime: '2024-01-18 11:45:00',
    loginIP: '192.168.1.102',
    loginAddress: '北京市丰台区',
    device: 'Mobile 设备',
    status: 0
  }
])

// 商家列表
const merchantList = ref([
  { id: 1, merchantName: '某某社区超市' },
  { id: 2, merchantName: '便利小店' }
])

// 添加账户
const addAccount = async (account: Omit<MerchantAccount, 'id' | 'createTime' | 'lastLoginTime'>) => {
  const newAccount: MerchantAccount = {
    ...account,
    id: Date.now(),
    createTime: new Date().toLocaleString('zh-CN'),
    lastLoginTime: ''
  }
  
  merchantAccounts.value.unshift(newAccount)
  
  // 同步到小程序端
  await syncAccountToMiniprogram(newAccount)
  
  return newAccount
}

// 更新账户
const updateAccount = async (id: number, updates: Partial<MerchantAccount>) => {
  const index = merchantAccounts.value.findIndex(item => item.id === id)
  if (index > -1) {
    merchantAccounts.value[index] = {
      ...merchantAccounts.value[index],
      ...updates
    }
    
    // 同步到小程序端
    await syncAccountToMiniprogram(merchantAccounts.value[index])
    
    return merchantAccounts.value[index]
  }
  return null
}

// 删除账户
const deleteAccount = async (id: number) => {
  const index = merchantAccounts.value.findIndex(item => item.id === id)
  if (index > -1) {
    const account = merchantAccounts.value[index]
    merchantAccounts.value.splice(index, 1)
    
    // 同步到小程序端
    await syncAccountDeleteToMiniprogram(id)
    
    return account
  }
  return null
}

// 切换账户状态
const toggleAccountStatus = async (id: number, status: number) => {
  const index = merchantAccounts.value.findIndex(item => item.id === id)
  if (index > -1) {
    merchantAccounts.value[index].status = status
    
    // 同步到小程序端
    await syncAccountStatusToMiniprogram(id, status)
    
    return merchantAccounts.value[index]
  }
  return null
}

// 同步账户到小程序端
const syncAccountToMiniprogram = async (account: MerchantAccount) => {
  // 模拟API调用
  console.log('同步账户到小程序端:', account)
  // 实际项目中应该调用API
  // return post('/api/merchant/account/sync', account)
  
  // 模拟同步成功
  return true
}

// 同步账户删除到小程序端
const syncAccountDeleteToMiniprogram = async (accountId: number) => {
  // 模拟API调用
  console.log('同步账户删除到小程序端:', accountId)
  // 实际项目中应该调用API
  // return delete(`/api/merchant/account/${accountId}/sync`)
  
  // 模拟同步成功
  return true
}

// 同步账户状态到小程序端
const syncAccountStatusToMiniprogram = async (accountId: number, status: number) => {
  // 模拟API调用
  console.log('同步账户状态到小程序端:', accountId, status)
  // 实际项目中应该调用API
  // return put(`/api/merchant/account/${accountId}/status/sync`, { status })
  
  // 模拟同步成功
  return true
}

// 添加登录日志
const addLoginLog = (log: Omit<LoginLog, 'id'>) => {
  const newLog: LoginLog = {
    ...log,
    id: Date.now()
  }
  loginLogs.value.unshift(newLog)
  
  // 只保留最近100条日志
  if (loginLogs.value.length > 100) {
    loginLogs.value = loginLogs.value.slice(0, 100)
  }
  
  return newLog
}

// 获取账户列表
const getAccountList = (filters?: {
  accountType?: string
  status?: string
  keyword?: string
  page?: number
  size?: number
}) => {
  let result = [...merchantAccounts.value]
  
  // 过滤
  if (filters) {
    if (filters.accountType) {
      result = result.filter(item => item.accountType.toString() === filters.accountType)
    }
    if (filters.status) {
      result = result.filter(item => item.status.toString() === filters.status)
    }
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase()
      result = result.filter(item => 
        item.accountName.toLowerCase().includes(keyword) ||
        item.phone.includes(keyword)
      )
    }
  }
  
  // 分页
  if (filters?.page && filters?.size) {
    const start = (filters.page - 1) * filters.size
    const end = start + filters.size
    result = result.slice(start, end)
  }
  
  return result
}

// 获取登录日志
const getLoginLogs = (accountId?: number, limit: number = 10) => {
  let result = [...loginLogs.value]
  
  if (accountId) {
    result = result.filter(item => item.accountId === accountId)
  }
  
  return result.slice(0, limit)
}

export function useMerchantAccount() {
  return {
    merchantAccounts,
    loginLogs,
    merchantList,
    addAccount,
    updateAccount,
    deleteAccount,
    toggleAccountStatus,
    addLoginLog,
    getAccountList,
    getLoginLogs,
    syncAccountToMiniprogram
  }
}
