import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { IJwtPayload, IRequestWithUser } from '../types';
import config from '../config';
import { AppError } from './error';

export const authenticate = async (
  req: IRequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401);
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AppError('No token provided', 401);
    }

    const decoded = jwt.verify(token, config.jwt.secret) as IJwtPayload;

    req.user = decoded;
    
    const tenantId = req.headers['x-tenant-id'];
    if (tenantId) {
      req.tenantId = parseInt(tenantId as string, 10);
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (
  req: IRequestWithUser,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      
      if (token) {
        const decoded = jwt.verify(token, config.jwt.secret) as IJwtPayload;
        req.user = decoded;
        
        const tenantId = req.headers['x-tenant-id'];
        if (tenantId) {
          req.tenantId = parseInt(tenantId as string, 10);
        }
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const generateTokens = (payload: IJwtPayload): { accessToken: string; refreshToken: string } => {
  const accessToken = jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });

  const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn
  });

  return { accessToken, refreshToken };
};

export const verifyRefreshToken = (token: string): IJwtPayload => {
  return jwt.verify(token, config.jwt.refreshSecret) as IJwtPayload;
};