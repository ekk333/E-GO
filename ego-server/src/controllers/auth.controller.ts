import { Request, Response, NextFunction } from 'express';
import { IRequestWithUser } from '../types';
import authService from '../services/auth.service';
import { loginValidation } from '../middleware/validate';

class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, email, password, phone } = req.body;

      const result = await authService.register({
        username,
        email,
        password,
        phone
      });

      res.status(201).json({
        code: 201,
        message: 'Registration successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password } = req.body;

      const result = await authService.login(username, password);

      res.status(200).json({
        code: 200,
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new Error('Refresh token is required');
      }

      const tokens = await authService.refreshToken(refreshToken);

      res.status(200).json({
        code: 200,
        message: 'Token refreshed successfully',
        data: tokens
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: IRequestWithUser, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new Error('User not authenticated');
      }

      const profile = await authService.getProfile(req.user.userId);

      res.status(200).json({
        code: 200,
        message: 'Success',
        data: profile
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: IRequestWithUser, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new Error('User not authenticated');
      }

      const updatedProfile = await authService.updateProfile(req.user.userId, req.body);

      res.status(200).json({
        code: 200,
        message: 'Profile updated successfully',
        data: updatedProfile
      });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: IRequestWithUser, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new Error('User not authenticated');
      }

      const { currentPassword, newPassword } = req.body;

      const result = await authService.changePassword(
        req.user.userId,
        currentPassword,
        newPassword
      );

      res.status(200).json({
        code: 200,
        message: result.message,
        data: null
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: IRequestWithUser, res: Response, _next: NextFunction): Promise<void> {
    res.status(200).json({
      code: 200,
      message: 'Logout successful',
      data: null
    });
  }
}

export default new AuthController();