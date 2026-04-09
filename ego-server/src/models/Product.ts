import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { IProduct, ProductStatus } from '../types';

interface ProductCreationAttributes extends Optional<IProduct, 'id' | 'createdAt' | 'updatedAt'> {}

class Product extends Model<IProduct, ProductCreationAttributes> implements IProduct {
  public id!: number;
  public merchantId!: number;
  public name!: string;
  public subtitle?: string;
  public description!: string;
  public categoryId!: number;
  public price!: number;
  public originalPrice?: number;
  public stock!: number;
  public images!: string;
  public detailImages?: string;
  public status!: ProductStatus;
  public isFeatured!: boolean;
  public viewCount!: number;
  public saleCount!: number;
  public supportDineIn!: boolean;
  public supportPickup!: boolean;
  public supportDelivery!: boolean;
  public brandId?: number;
  public origin?: string;
  public code?: string;
  public presellEnabled?: boolean;
  public presellDeliveryTime?: Date;
  public promotionEnabled?: boolean;
  public groupPrice?: number;
  public groupPeople?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    merchantId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'merchants',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    subtitle: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    categoryId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    originalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    stock: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0
    },
    images: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: []
    },
    detailImages: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ProductStatus)),
      allowNull: false,
      defaultValue: ProductStatus.DRAFT
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    viewCount: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0
    },
    saleCount: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0
    },
    supportDineIn: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    supportPickup: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    supportDelivery: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    brandId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    origin: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    presellEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    presellDeliveryTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    promotionEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    groupPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    groupPeople: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    indexes: [
      { fields: ['merchantId'] },
      { fields: ['categoryId'] },
      { fields: ['status'] },
      { fields: ['isFeatured'] }
    ]
  }
);

export default Product;