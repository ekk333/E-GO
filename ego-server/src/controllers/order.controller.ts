import { Request, Response, NextFunction } from 'express';
import orderService from '../services/order.service';

class OrderController {
  async getAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, pageSize, status, startDate, endDate, search } = req.query;

      const result = await orderService.getAllOrders({
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        status: status as any,
        startDate: startDate as string,
        endDate: endDate as string,
        search: search as string
      });

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const order = await orderService.getOrderById(parseInt(id, 10));

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.createOrder(req.body);

      res.status(201).json({
        code: 201,
        message: 'Order created successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, paymentMethod } = req.body;

      const order = await orderService.updateOrderStatus(
        parseInt(id, 10),
        status,
        paymentMethod
      );

      res.status(200).json({
        code: 200,
        message: 'Order status updated successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const order = await orderService.cancelOrder(parseInt(id, 10), 0);

      res.status(200).json({
        code: 200,
        message: 'Order cancelled successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { startDate, endDate } = req.query;

      const stats = await orderService.getOrderStats({
        startDate: startDate as string,
        endDate: endDate as string
      });

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new OrderController();