import { Op } from 'sequelize';
import Merchant from '../models/Merchant';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import { IMerchant, IPaginationResult, MerchantStatus, UserRole, UserStatus } from '../types';
import config from '../config';
import { AppError } from '../middleware/error';

class MerchantService {
  async getAllMerchants(params: {
    page?: number;
    pageSize?: number;
    status?: MerchantStatus;
    search?: string;
  }): Promise<IPaginationResult<IMerchant>> {
    const { page = 1, pageSize = 20, status, search } = params;
    const offset = (page - 1) * pageSize;

    const whereClause: any = {};

    if (status) {
      whereClause.status = status;
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { contactName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { contactPhone: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Merchant.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      list: rows.map(row => row.toJSON() as IMerchant),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize)
    };
  }

  async getMerchantById(id: number): Promise<IMerchant> {
    const merchant = await Merchant.findByPk(id);

    if (!merchant) {
      throw new AppError('Merchant not found', 404);
    }

    return merchant.toJSON() as IMerchant;
  }

  async createMerchant(data: {
    name: string;
    contactName: string;
    contactPhone: string;
    email: string;
    businessLicense?: string;
    adminUsername: string;
    adminEmail: string;
    adminPassword: string;
  }): Promise<{ merchant: IMerchant; adminUser: any }> {
    const existingMerchant = await Merchant.findOne({
      where: { email: data.email }
    });

    if (existingMerchant) {
      throw new AppError('Merchant with this email already exists', 409);
    }

    const existingUser = await User.findOne({
      where: { email: data.adminEmail }
    });

    if (existingUser) {
      throw new AppError('Admin user with this email already exists', 409);
    }

    const merchant = await Merchant.create({
      name: data.name,
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      email: data.email,
      businessLicense: data.businessLicense || null,
      status: MerchantStatus.PENDING
    });

    const hashedPassword = await bcrypt.hash(data.adminPassword, config.security.bcryptSaltRounds);

    const adminUser = await User.create({
      username: data.adminUsername,
      email: data.adminEmail,
      password: hashedPassword,
      role: UserRole.MERCHANT_ADMIN,
      status: UserStatus.ACTIVE,
      tenantId: merchant.id
    });

    return {
      merchant: merchant.toJSON() as IMerchant,
      adminUser: adminUser.toJSON()
    };
  }

  async updateMerchant(id: number, data: Partial<IMerchant>): Promise<IMerchant> {
    const merchant = await Merchant.findByPk(id);

    if (!merchant) {
      throw new AppError('Merchant not found', 404);
    }

    await merchant.update(data);

    const updatedMerchant = await Merchant.findByPk(id);

    return updatedMerchant!.toJSON() as IMerchant;
  }

  async updateMerchantStatus(id: number, status: MerchantStatus, reason?: string): Promise<IMerchant> {
    const merchant = await Merchant.findByPk(id);

    if (!merchant) {
      throw new AppError('Merchant not found', 404);
    }

    await merchant.update({ status });

    if (status === MerchantStatus.APPROVED) {
      await User.update(
        { status: UserStatus.ACTIVE },
        { where: { tenantId: id } }
      );
    } else if (status === MerchantStatus.SUSPENDED || status === MerchantStatus.REJECTED) {
      await User.update(
        { status: UserStatus.INACTIVE },
        { where: { tenantId: id } }
      );
    }

    return merchant.toJSON() as IMerchant;
  }

  async getMerchantStats(merchantId: number): Promise<{
    totalOrders: number;
    totalRevenue: number;
    totalProducts: number;
    activeProducts: number;
  }> {
    const Order = (await import('../models/Order')).default;
    const Product = (await import('../models/Product')).default;

    const [
      totalOrders,
      orderStats,
      productStats
    ] = await Promise.all([
      Order.count({ where: { merchantId } }),
      Order.findAll({
        where: { merchantId, status: 'COMPLETED' },
        attributes: [[require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalRevenue']],
        raw: true
      }),
      Product.findAndCountAll({
        where: { merchantId, status: 'APPROVED' }
      })
    ]);

    return {
      totalOrders,
      totalRevenue: parseFloat(orderStats[0]?.totalRevenue || '0'),
      totalProducts: productStats.count,
      activeProducts: productStats.count
    };
  }
}

export default new MerchantService();