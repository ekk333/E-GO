import { Op } from 'sequelize';
import Promoter from '../models/Promoter';
import { IPromoter, IPaginationResult, PromoterStatus } from '../types';
import { AppError } from '../middleware/error';

class PromoterService {
  async getAllPromoters(params: {
    page?: number;
    pageSize?: number;
    merchantId?: number;
    status?: PromoterStatus;
    level?: number;
    search?: string;
  }): Promise<IPaginationResult<IPromoter>> {
    const { page = 1, pageSize = 20, merchantId, status, level, search } = params;
    const offset = (page - 1) * pageSize;

    const whereClause: any = {};

    if (merchantId) {
      whereClause.merchantId = merchantId;
    }

    if (status) {
      whereClause.status = status;
    }

    if (level) {
      whereClause.level = level;
    }

    if (search) {
      const User = (await import('../models/User')).default;
      const users = await User.findAll({
        where: {
          [Op.or]: [
            { username: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } }
          ]
        },
        attributes: ['id']
      });
      
      whereClause.userId = { [Op.in]: users.map(u => u.id) };
    }

    const { count, rows } = await Promoter.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      list: rows.map(row => row.toJSON() as IPromoter),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize)
    };
  }

  async getPromoterById(id: number): Promise<IPromoter> {
    const promoter = await Promoter.findByPk(id);

    if (!promoter) {
      throw new AppError('Promoter not found', 404);
    }

    return promoter.toJSON() as IPromoter;
  }

  async createPromoter(userId: number, data: {
    merchantId?: number;
    level?: number;
  }): Promise<IPromoter> {
    const existingPromoter = await Promoter.findOne({
      where: { userId }
    });

    if (existingPromoter) {
      throw new AppError('Promoter profile already exists for this user', 409);
    }

    const promoter = await Promoter.create({
      userId,
      ...data,
      level: data.level || 1,
      totalCommission: 0,
      withdrawnAmount: 0,
      pendingCommission: 0,
      status: PromoterStatus.ACTIVE
    });

    return promoter.toJSON() as IPromoter;
  }

  async updatePromoterStatus(id: number, status: PromoterStatus): Promise<IPromoter> {
    const promoter = await Promoter.findByPk(id);

    if (!promoter) {
      throw new AppError('Promoter not found', 404);
    }

    await promoter.update({ status });

    return promoter.toJSON() as IPromoter;
  }

  async getPromoterStats(promoterId: number): Promise<{
    totalOrders: number;
    totalCommission: number;
    pendingWithdrawal: number;
    teamSize: number;
  }> {
    const Order = (await import('../models/Order')).default;

    const stats = await Promoter.findByPk(promoterId);

    if (!stats) {
      throw new AppError('Promoter not found', 404);
    }

    return {
      totalOrders: 0,
      totalCommission: parseFloat(stats.totalCommission.toString()),
      pendingWithdrawal: parseFloat(stats.pendingCommission.toString()),
      teamSize: 0
    };
  }

  getCommissionRules(): {
    defaultRate: number;
    settlementCycle: number;
    levelRates: Array<{
      levelId: string;
      levelName: string;
      rate: number;
      taskType: string;
      taskValue: number;
    }>;
  } {
    return {
      defaultRate: 1,
      settlementCycle: 1,
      levelRates: [
        { levelId: '1', levelName: '青铜团长', rate: 1, taskType: 'orderCount', taskValue: 10 },
        { levelId: '2', levelName: '白银团长', rate: 2, taskType: 'orderCount', taskValue: 50 },
        { levelId: '3', levelName: '黄金团长', rate: 3, taskType: 'orderCount', taskValue: 100 },
        { levelId: '4', levelName: '钻石团长', rate: 5, taskType: 'orderCount', taskValue: 500 }
      ]
    };
  }
}

export default new PromoterService();