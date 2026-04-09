import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { IOrder, OrderStatus } from '../types';

interface OrderCreationAttributes extends Optional<IOrder, 'id' | 'createdAt' | 'updatedAt'> {}

class Order extends Model<IOrder, OrderCreationAttributes> implements IOrder {
  public id!: number;
  public orderNo!: string;
  public userId!: number;
  public merchantId!: number;
  public productId!: number;
  public amount!: number;
  public status!: OrderStatus;
  public paymentMethod?: string;
  public paymentAt?: Date;
  public shippingAddress!: string;
  public remark?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    orderNo: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    merchantId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'merchants',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM(...Object.values(OrderStatus)),
      allowNull: false,
      defaultValue: OrderStatus.PENDING_PAYMENT
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    paymentAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    shippingAddress: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    remark: {
      type: DataTypes.STRING(500),
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Order',
    tableName: 'orders',
    indexes: [
      { fields: ['orderNo'], unique: true },
      { fields: ['userId'] },
      { fields: ['merchantId'] },
      { fields: ['status'] },
      { fields: ['createdAt'] }
    ]
  }
);

export default Order;