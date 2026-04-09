import { Request, Response, NextFunction } from 'express';
import promoterService from '../services/promoter.service';

class PromoterController {
  async getAllPromoters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, pageSize, status, level, search } = req.query;

      const result = await promoterService.getAllPromoters({
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        status: status as any,
        level: level ? parseInt(level as string) : undefined,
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

  async getPromoterById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const promoter = await promoterService.getPromoterById(parseInt(id, 10));

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: promoter
      });
    } catch (error) {
      next(error);
    }
  }

  async createPromoter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, ...data } = req.body;

      const promoter = await promoterService.createPromoter(userId, data);

      res.status(201).json({
        code: 201,
        message: 'Promoter created successfully',
        data: promoter
      });
    } catch (error) {
      next(error);
    }
  }

  async updatePromoterStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const promoter = await promoterService.updatePromoterStatus(
        parseInt(id, 10),
        status
      );

      res.status(200).json({
        code: 200,
        message: 'Promoter status updated successfully',
        data: promoter
      });
    } catch (error) {
      next(error);
    }
  }

  async getPromoterStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const stats = await promoterService.getPromoterStats(parseInt(id, 10));

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  async getCommissionRules(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rules = promoterService.getCommissionRules();

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: rules
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new PromoterController();