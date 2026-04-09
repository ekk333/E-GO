import request from '../utils/request'

export interface LevelRate {
  levelId: string
  levelName: string
  rate: number
  taskType: string
  taskValue: number
}

export interface CommissionRules {
  defaultRate: number
  settlementCycle: number
  levelRates: LevelRate[]
}

export const getCommissionRules = (): Promise<CommissionRules> => {
  return request.get('/promoter/commission-rules')
}
