import { ref, computed } from 'vue'

interface LevelRate {
  levelName: string
  levelId: string
  rate: number
  taskType: string
  taskValue: number
}

interface CommissionRule {
  defaultRate: number
  settlementCycle: number
  levelRates: LevelRate[]
  penaltyRule: string
  syncWithMiniprogram: boolean
}

interface PromoterData {
  id: string
  name: string
  orderCount: number
  amount: number
  groupCount: number
  promoteCount: number
  currentLevel: string
  currentRate: number
}

const commissionRules = ref<CommissionRule>({
  defaultRate: 10,
  settlementCycle: 3,
  levelRates: [
    { 
      levelName: '普通团长', 
      levelId: '1', 
      rate: 10,
      taskType: 'orderCount',
      taskValue: 10
    },
    { 
      levelName: '高级团长', 
      levelId: '2', 
      rate: 12,
      taskType: 'orderCount',
      taskValue: 50
    },
    { 
      levelName: '精英团长', 
      levelId: '3', 
      rate: 15,
      taskType: 'orderCount',
      taskValue: 100
    }
  ],
  penaltyRule: '1. 恶意推广扣罚50%佣金\n2. 刷单扣罚100%佣金\n3. 虚假宣传扣罚80%佣金',
  syncWithMiniprogram: true
})

// 计算团长等级
const calculatePromoterLevel = (promoterData: PromoterData): { levelId: string; levelName: string; rate: number } => {
  // 按任务值从高到低排序
  const sortedLevels = [...commissionRules.value.levelRates].sort((a, b) => b.taskValue - a.taskValue)
  
  for (const level of sortedLevels) {
    let taskValue: number
    
    switch (level.taskType) {
      case 'orderCount':
        taskValue = promoterData.orderCount
        break
      case 'amount':
        taskValue = promoterData.amount
        break
      case 'groupCount':
        taskValue = promoterData.groupCount
        break
      case 'promoteCount':
        taskValue = promoterData.promoteCount
        break
      default:
        taskValue = 0
    }
    
    if (taskValue >= level.taskValue) {
      return {
        levelId: level.levelId,
        levelName: level.levelName,
        rate: level.rate
      }
    }
  }
  
  // 默认等级
  return {
    levelId: '1',
    levelName: '普通团长',
    rate: commissionRules.value.defaultRate
  }
}

// 计算佣金
const calculateCommission = (amount: number, rate: number): number => {
  return amount * (rate / 100)
}

// 更新佣金规则
const updateCommissionRules = (rules: CommissionRule) => {
  commissionRules.value = rules
  // 同步到小程序端
  if (rules.syncWithMiniprogram) {
    syncRulesToMiniprogram(rules)
  }
}

// 同步规则到小程序端
const syncRulesToMiniprogram = (rules: CommissionRule) => {
  // 模拟API调用
  console.log('同步佣金规则到小程序端:', rules)
  // 实际项目中应该调用API
  // return post('/api/promoter/commission/sync', rules)
}

// 获取团长等级进度
const getPromoterLevelProgress = (promoterData: PromoterData) => {
  // 按任务值从低到高排序
  const sortedLevels = [...commissionRules.value.levelRates].sort((a, b) => a.taskValue - b.taskValue)
  
  // 找到当前等级
  const currentLevel = calculatePromoterLevel(promoterData)
  const currentLevelIndex = sortedLevels.findIndex(level => level.levelId === currentLevel.levelId)
  
  if (currentLevelIndex === -1) {
    return {
      currentLevel: currentLevel,
      nextLevel: null,
      progress: 0,
      remaining: 0
    }
  }
  
  // 计算下一个等级
  const nextLevel = currentLevelIndex < sortedLevels.length - 1 ? sortedLevels[currentLevelIndex + 1] : null
  
  // 计算当前等级的任务值
  const currentLevelData = sortedLevels[currentLevelIndex]
  let currentTaskValue: number
  
  switch (currentLevelData.taskType) {
    case 'orderCount':
      currentTaskValue = promoterData.orderCount
      break
    case 'amount':
      currentTaskValue = promoterData.amount
      break
    case 'groupCount':
      currentTaskValue = promoterData.groupCount
      break
    case 'promoteCount':
      currentTaskValue = promoterData.promoteCount
      break
    default:
      currentTaskValue = 0
  }
  
  // 计算进度
  let progress = 0
  let remaining = 0
  
  if (nextLevel) {
    const taskDiff = nextLevel.taskValue - currentLevelData.taskValue
    const currentDiff = currentTaskValue - currentLevelData.taskValue
    progress = Math.min(Math.round((currentDiff / taskDiff) * 100), 100)
    remaining = nextLevel.taskValue - currentTaskValue
  } else {
    progress = 100
    remaining = 0
  }
  
  return {
    currentLevel,
    nextLevel: nextLevel || null,
    progress,
    remaining
  }
}

export function useCommissionSystem() {
  return {
    commissionRules,
    calculatePromoterLevel,
    calculateCommission,
    updateCommissionRules,
    syncRulesToMiniprogram,
    getPromoterLevelProgress
  }
}
