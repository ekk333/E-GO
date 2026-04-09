import { Request, Response, NextFunction } from 'express';
import merchantService from '../services/merchant.service';

class MerchantController {
  async getAllMerchants(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, pageSize, status, search } = req.query;

      const result = await merchantService.getAllMerchants({
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        status: status as any,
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

  async getMerchantById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const merchant = await merchantService.getMerchantById(parseInt(id, 10));

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: merchant
      });
    } catch (error) {
      next(error);
    }
  }

  async createMerchant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await merchantService.createMerchant(req.body);

      res.status(201).json({
        code: 201,
        message: 'Merchant created successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMerchant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const merchant = await merchantService.updateMerchant(parseInt(id, 10), req.body);

      res.status(200).json({
        code: 200,
        message: 'Merchant updated successfully',
        data: merchant
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMerchantStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, reason } = req.body;

      const merchant = await merchantService.updateMerchantStatus(
        parseInt(id, 10),
        status,
        reason
      );

      res.status(200).json({
        code: 200,
        message: `Merchant ${status.toLowerCase()} successfully`,
        data: merchant
      });
    } catch (error) {
      next(error);
    }
  }

  async getMerchantStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const stats = await merchantService.getMerchantStats(parseInt(id, 10));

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

export default new MerchantController();