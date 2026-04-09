import { Request, Response, NextFunction } from 'express';
import { IRequestWithUser, UserRole } from '../types';
import { AppError } from './error';

interface RoleCheckOptions {
  roles?: UserRole[];
  requireTenant?: boolean;
  checkOwnership?: boolean;
  resourceIdParam?: string;
}

export const authorize = (options: RoleCheckOptions = {}) => {
  return async (req: IRequestWithUser, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { roles, requireTenant = false, checkOwnership = false } = options;

      if (roles && roles.length > 0 && !roles.includes(req.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      if (requireTenant && !req.tenantId && req.user.role !== UserRole.SUPER_ADMIN) {
        throw new AppError('Tenant ID required', 403);
      }

      if (checkOwnership) {
        const resourceId = req.params[options.resourceIdParam || 'id'];
        if (resourceId && parseInt(resourceId, 10) !== req.user.userId) {
          throw new AppError('Access denied to this resource', 403);
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const superAdminOnly = authorize({ roles: [UserRole.SUPER_ADMIN] });
export const merchantOnly = authorize({ 
  roles: [UserRole.MERCHANT_ADMIN, UserRole.MERCHANT_STAFF],
  requireTenant: true 
});
export const promoterOnly = authorize({ roles: [UserRole.PROMOTER] });