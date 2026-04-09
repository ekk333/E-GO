import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Merchant from '../models/Merchant';
import { IUser, UserRole, UserStatus, IJwtPayload } from '../types';
import config from '../config';
import { AppError } from '../middleware/error';
import { generateTokens } from '../middleware/auth';

class AuthService {
  async register(data: {
    username: string;
    email: string;
    password: string;
    phone?: string;
    role?: UserRole;
    tenantId?: number;
  }): Promise<{ user: Omit<IUser, 'password'>; tokens: { accessToken: string; refreshToken: string } }> {
    const existingUser = await User.findOne({
      where: {
        $or: [{ email: data.email }, { username: data.username }]
      }
    });

    if (existingUser) {
      throw new AppError('Username or email already exists', 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, config.security.bcryptSaltRounds);

    const user = await User.create({
      username: data.username,
      email: data.email,
      password: hashedPassword,
      phone: data.phone || null,
      role: data.role || UserRole.MERCHANT_STAFF,
      status: UserStatus.ACTIVE,
      tenantId: data.tenantId || null
    });

    const userObj = user.toJSON() as IUser;
    delete (userObj as any).password;

    const tokens = generateTokens({
      userId: user.id,
      role: user.role,
      tenantId: user.tenantId || undefined
    });

    return { user: userObj, tokens };
  }

  async login(username: string, password: string): Promise<{
    user: Omit<IUser, 'password'>;
    tokens: { accessToken: string; refreshToken: string };
    merchant?: any;
  }> {
    const user = await User.findOne({
      where: {
        $or: [{ username }, { email: username }]
      },
      include: user.role === UserRole.MERCHANT_ADMIN || user.role === UserRole.MERCHANT_STAFF ? [{
        model: Merchant,
        as: 'merchant',
        required: false
      }] : []
    }) as any;

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    if (user.status === UserStatus.BANNED) {
      throw new AppError('Account has been banned', 403);
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new AppError('Account is inactive', 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    await user.update({ lastLoginAt: new Date() });

    const userObj = user.toJSON() as IUser;
    delete (userObj as any).password;

    const tokens = generateTokens({
      userId: user.id,
      role: user.role,
      tenantId: user.tenantId || undefined
    });

    return {
      user: userObj,
      tokens,
      merchant: user.merchant || undefined
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as IJwtPayload;

      const user = await User.findByPk(decoded.userId);

      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new AppError('User not found or inactive', 401);
      }

      return generateTokens({
        userId: user.id,
        role: user.role,
        tenantId: user.tenantId || undefined
      });
    } catch (error) {
      throw new AppError('Invalid or expired refresh token', 401);
    }
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ): Promise<{ message: string }> {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, config.security.bcryptSaltRounds);

    await user.update({ password: hashedPassword });

    return { message: 'Password changed successfully' };
  }

  async getProfile(userId: number): Promise<Omit<IUser, 'password'>> {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.toJSON() as Omit<IUser, 'password'>;
  }

  async updateProfile(userId: number, data: Partial<IUser>): Promise<Omit<IUser, 'password'>> {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const allowedFields = ['username', 'email', 'phone', 'avatar'];
    const updateData: any = {};

    for (const field of allowedFields) {
      if (data[field as keyof IUser] !== undefined) {
        updateData[field] = data[field as keyof IUser];
      }
    }

    await user.update(updateData);

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    return updatedUser!.toJSON() as Omit<IUser, 'password'>;
  }
}

export default new AuthService();