import { Op } from 'sequelize';
import User from '../models/User';
import { IUser, IPaginationResult, UserRole, UserStatus } from '../types';
import { AppError } from '../middleware/error';

class UserService {
  async getAllUsers(params: {
    page?: number;
    pageSize?: number;
    role?: UserRole;
    status?: UserStatus;
    search?: string;
    tenantId?: number;
  }): Promise<IPaginationResult<IUser>> {
    const { page = 1, pageSize = 20, role, status, search, tenantId } = params;
    const offset = (page - 1) * pageSize;

    const whereClause: any = {};

    if (role) {
      whereClause.role = role;
    }

    if (status) {
      whereClause.status = status;
    }

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    if (search) {
      whereClause[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%{search}%` } },
        { phone: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['password'] }
    });

    return {
      list: rows.map(row => row.toJSON() as IUser),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize)
    };
  }

  async getUserById(id: number): Promise<IUser> {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.toJSON() as IUser;
  }

  async createUser(data: Partial<IUser>): Promise<IUser> {
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { email: data.email },
          { username: data.username }
        ]
      }
    });

    if (existingUser) {
      throw new AppError('Username or email already exists', 409);
    }

    const user = await User.create(data as any);

    const createdUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] }
    });

    return createdUser!.toJSON() as IUser;
  }

  async updateUser(id: number, data: Partial<IUser>): Promise<IUser> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.update(data);

    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });

    return updatedUser!.toJSON() as IUser;
  }

  async deleteUser(id: number): Promise<{ message: string }> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.destroy();

    return { message: 'User deleted successfully' };
  }

  async updateUserStatus(id: number, status: UserStatus): Promise<IUser> {
    const user = await User.findByPk(id);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.update({ status });

    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });

    return updatedUser!.toJSON() as IUser;
  }
}

export default new UserService();