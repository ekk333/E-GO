import { Op } from 'sequelize';
import Product from '../models/Product';
import { IProduct, IPaginationResult, ProductStatus } from '../types';
import { AppError } from '../middleware/error';

class ProductService {
  async getAllProducts(params: {
    page?: number;
    pageSize?: number;
    merchantId?: number;
    categoryId?: number;
    status?: ProductStatus;
    search?: string;
    isFeatured?: boolean;
  }): Promise<IPaginationResult<IProduct>> {
    const { page = 1, pageSize = 20, merchantId, categoryId, status, search, isFeatured } = params;
    const offset = (page - 1) * pageSize;

    const whereClause: any = {};

    if (merchantId) {
      whereClause.merchantId = merchantId;
    }

    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    if (status) {
      whereClause.status = status;
    }

    if (isFeatured !== undefined) {
      whereClause.isFeatured = isFeatured;
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Product.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return {
      list: rows.map(row => row.toJSON() as IProduct),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize)
    };
  }

  async getProductById(id: number): Promise<IProduct> {
    const product = await Product.findByPk(id);

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return product.toJSON() as IProduct;
  }

  async createProduct(merchantId: number, data: Partial<IProduct>): Promise<IProduct> {
    const product = await Product.create({
      ...data,
      merchantId,
      status: ProductStatus.DRAFT
    });

    return product.toJSON() as IProduct;
  }

  async updateProduct(id: number, merchantId: number, data: Partial<IProduct>): Promise<IProduct> {
    const product = await Product.findOne({
      where: { id, merchantId }
    });

    if (!product) {
      throw new AppError('Product not found or access denied', 404);
    }

    await product.update(data);

    const updatedProduct = await Product.findByPk(id);

    return updatedProduct!.toJSON() as IProduct;
  }

  async deleteProduct(id: number, merchantId: number): Promise<{ message: string }> {
    const product = await Product.findOne({
      where: { id, merchantId }
    });

    if (!product) {
      throw new AppError('Product not found or access denied', 404);
    }

    await product.destroy();

    return { message: 'Product deleted successfully' };
  }

  async updateProductStatus(id: number, status: ProductStatus, reason?: string): Promise<IProduct> {
    const product = await Product.findByPk(id);

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    await product.update({ status });

    return product.toJSON() as IProduct;
  }

  async submitForReview(id: number, merchantId: number): Promise<IProduct> {
    const product = await Product.findOne({
      where: { id, merchantId }
    });

    if (!product) {
      throw new AppError('Product not found or access denied', 404);
    }

    await product.update({ status: ProductStatus.PENDING_REVIEW });

    return product.toJSON() as IProduct;
  }

  async getPublishedProducts(params: {
    page?: number;
    pageSize?: number;
    lastSyncTime?: Date;
  }): Promise<IPaginationResult<IProduct> & { syncTime: Date }> {
    const { page = 1, pageSize = 50, lastSyncTime } = params;
    const offset = (page - 1) * pageSize;

    const whereClause: any = {
      status: ProductStatus.APPROVED
    };

    if (lastSyncTime) {
      whereClause.updatedAt = {
        [Op.gt]: lastSyncTime
      };
    }

    const { count, rows } = await Product.findAndCountAll({
      where: whereClause,
      limit: pageSize,
      offset,
      order: [['updatedAt', 'DESC']]
    });

    return {
      list: rows.map(row => row.toJSON() as IProduct),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
      syncTime: new Date()
    };
  }

  async getProductUpdateTime(id: number): Promise<{ updatedAt: Date } | null> {
    const product = await Product.findByPk(id, {
      attributes: ['updatedAt']
    });
    return product ? { updatedAt: product.updatedAt } : null;
  }
}

export default new ProductService();