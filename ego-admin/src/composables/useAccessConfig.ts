import { ref, computed } from 'vue'

interface AccessConfig {
  recruitEnabled: boolean
  qualificationTypes: string[]
  minConsumeAmount: number
  minGroupCount: number
  auditType: number
  remark: string
  syncWithMiniprogram: boolean
}

interface ConfigLog {
  id: string
  action: string
  content: string
  operator: string
  createTime: string
}

const accessConfig = ref<AccessConfig>({
  recruitEnabled: true,
  qualificationTypes: ['2'],
  minConsumeAmount: 100,
  minGroupCount: 3,
  auditType: 1,
  remark: '',
  syncWithMiniprogram: true
})

const configLogs = ref<ConfigLog[]>([
  {
    id: '1',
    action: '修改',
    content: '开启招募通道，设置实名认证门槛',
    operator: 'admin',
    createTime: '2024-01-01 10:00:00'
  },
  {
    id: '2',
    action: '修改',
    content: '添加成功开团数量门槛，设置为3个',
    operator: 'admin',
    createTime: '2024-01-02 14:30:00'
  }
])

// 保存配置
const saveAccessConfig = async (config: AccessConfig) => {
  // 保存配置
  accessConfig.value = config
  
  // 记录配置变更日志
  addConfigLog('修改', JSON.stringify(config), 'admin')
  
  // 同步到小程序端
  if (config.syncWithMiniprogram) {
    await syncConfigToMiniprogram(config)
  }
  
  return true
}

// 同步配置到小程序端
const syncConfigToMiniprogram = async (config: AccessConfig) => {
  // 模拟API调用
  console.log('同步配置到小程序端:', config)
  // 实际项目中应该调用API
  // return post('/api/promoter/access/sync', config)
  
  // 模拟同步成功
  return true
}

// 添加配置变更日志
const addConfigLog = (action: string, content: string, operator: string) => {
  const newLog: ConfigLog = {
    id: Date.now().toString(),
    action,
    content,
    operator,
    createTime: new Date().toLocaleString('zh-CN')
  }
  configLogs.value.unshift(newLog)
  
  // 只保留最近50条日志
  if (configLogs.value.length > 50) {
    configLogs.value = configLogs.value.slice(0, 50)
  }
}

// 验证配置
const validateConfig = (config: AccessConfig): { valid: boolean; message?: string } => {
  // 验证申请门槛
  if (config.qualificationTypes.length === 0) {
    return { valid: false, message: '至少需要选择一个申请门槛' }
  }
  
  // 验证消费达标金额
  if (config.qualificationTypes.includes('3') && config.minConsumeAmount <= 0) {
    return { valid: false, message: '消费达标金额必须大于0' }
  }
  
  // 验证开团数量
  if (config.qualificationTypes.includes('4') && config.minGroupCount <= 0) {
    return { valid: false, message: '成功开团数量必须大于0' }
  }
  
  return { valid: true }
}

// 重置配置到默认值
const resetConfigToDefault = () => {
  accessConfig.value = {
    recruitEnabled: true,
    qualificationTypes: ['2'],
    minConsumeAmount: 100,
    minGroupCount: 3,
    auditType: 1,
    remark: '',
    syncWithMiniprogram: true
  }
  addConfigLog('重置', '重置配置到默认值', 'admin')
}

// 获取配置变更历史
const getConfigLogs = (limit: number = 10) => {
  return configLogs.value.slice(0, limit)
}

export function useAccessConfig() {
  return {
    accessConfig,
    configLogs,
    saveAccessConfig,
    syncConfigToMiniprogram,
    addConfigLog,
    validateConfig,
    resetConfigToDefault,
    getConfigLogs
  }
}
