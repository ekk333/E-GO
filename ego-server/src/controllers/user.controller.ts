import { Request, Response, NextFunction } from 'express';
import userService from '../services/user.service';
import { paginationValidation, idParamValidation } from '../middleware/validate';

class UserController {
  async getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, pageSize, role, status, search } = req.query;

      const result = await userService.getAllUsers({
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        role: role as any,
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

  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const user = await userService.getUserById(parseInt(id, 10));

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  async createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.createUser(req.body);

      res.status(201).json({
        code: 201,
        message: 'User created successfully',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const user = await userService.updateUser(parseInt(id, 10), req.body);

      res.status(200).json({
        code: 200,
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const result = await userService.deleteUser(parseInt(id, 10));

      res.status(200).json({
        code: 200,
        message: result.message,
        data: null
      });
    } catch (error) {
      next(error);
    }
  }

  async updateUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const user = await userService.updateUserStatus(parseInt(id, 10), status);

      res.status(200).json({
        code: 200,
        message: 'User status updated successfully',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();