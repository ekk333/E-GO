import { Op } from 'sequelize';
import Order from '../models/Order';
import { IOrder, IPaginationResult, OrderStatus } from '../types';
import { AppError } from '../middleware/error';
import { v4 as uuidv4 } from 'uuid';

class OrderService {
  async getAllOrders(params: {
    page?: number;
    pageSize?: number;
    userId?: number;
    merchantId?: number;
    status?: OrderStatus;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<IPaginationResult<IOrder>> {
    const { page = 1, pageSize = 20, userId, merchantId, status, startDate, endDate, search } = params;
    const offset = (page - 1) * pageSize;

    const whereClause: any = {};

    if (userId) {
      whereClause.userId = userId;
    }

    if (merchantId) {
      whereClause.merchantId = merchantId;
    }

    if (status) {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    if (search) {
      whereClause.orderNo = { [Op.like]: `%${search}%` };
    }

    const { count, rows } = await Order.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      list: rows.map(row => row.toJSON() as IOrder),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize)
    };
  }

  async getOrderById(id: number): Promise<IOrder> {
    const order = await Order.findByPk(id);

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    return order.toJSON() as IOrder;
  }

  async createOrder(data: {
    userId: number;
    merchantId: number;
    productId: number;
    amount: number;
    shippingAddress: string;
    remark?: string;
  }): Promise<IOrder> {
    const orderNo = `EGO${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const order = await Order.create({
      orderNo,
      ...data,
      status: OrderStatus.PENDING_PAYMENT
    });

    return order.toJSON() as IOrder;
  }

  async updateOrderStatus(id: number, status: OrderStatus, paymentMethod?: string): Promise<IOrder> {
    const order = await Order.findByPk(id);

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    const updateData: any = { status };

    if (status === OrderStatus.PAID && paymentMethod) {
      updateData.paymentMethod = paymentMethod;
      updateData.paymentAt = new Date();
    }

    await order.update(updateData);

    return order.toJSON() as IOrder;
  }

  async cancelOrder(id: number, userId: number): Promise<IOrder> {
    const order = await Order.findOne({
      where: { id, userId }
    });

    if (!order) {
      throw new AppError('Order not found or access denied', 404);
    }

    if (![OrderStatus.PENDING_PAYMENT].includes(order.status)) {
      throw new AppError('Only pending orders can be cancelled', 400);
    }

    await order.update({ status: OrderStatus.CANCELLED });

    return order.toJSON() as IOrder;
  }

  async getOrderStats(params: {
    merchantId?: number;
    userId?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalOrders: number;
    totalRevenue: number;
    completedOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
  }> {
    const whereClause: any = {};

    if (params.merchantId) {
      whereClause.merchantId = params.merchantId;
    }

    if (params.userId) {
      whereClause.userId = params.userId;
    }

    if (params.startDate && params.endDate) {
      whereClause.createdAt = {
        [Op.between]: [new Date(params.startDate), new Date(params.endDate)]
      };
    }

    const [
      totalOrders,
      revenueResult,
      completedOrders,
      pendingOrders,
      cancelledOrders
    ] = await Promise.all([
      Order.count({ where: whereClause }),
      Order.findAll({
        where: { ...whereClause, status: OrderStatus.COMPLETED },
        attributes: [[require('sequelize').fn('SUM', require('sequelize').col('amount')), 'totalRevenue']],
        raw: true
      }),
      Order.count({ where: { ...whereClause, status: OrderStatus.COMPLETED } }),
      Order.count({ where: { ...whereClause, status: OrderStatus.PENDING_PAYMENT } }),
      Order.count({ where: { ...whereClause, status: OrderStatus.CANCELLED } })
    ]);

    return {
      totalOrders,
      totalRevenue: parseFloat(revenueResult[0]?.totalRevenue || '0'),
      completedOrders,
      pendingOrders,
      cancelledOrders
    };
  }
}

export default new OrderService();