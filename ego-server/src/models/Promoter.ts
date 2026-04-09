import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { IPromoter, PromoterStatus } from '../types';

interface PromoterCreationAttributes extends Optional<IPromoter, 'id' | 'createdAt' | 'updatedAt'> {}

class Promoter extends Model<IPromoter, PromoterCreationAttributes> implements IPromoter {
  public id!: number;
  public userId!: number;
  public merchantId?: number;
  public level!: number;
  public totalCommission!: number;
  public withdrawnAmount!: number;
  public pendingCommission!: number;
  public status!: PromoterStatus;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Promoter.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    merchantId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: 'merchants',
        key: 'id'
      }
    },
    level: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1
    },
    totalCommission: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    withdrawnAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    pendingCommission: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    status: {
      type: DataTypes.ENUM(...Object.values(PromoterStatus)),
      allowNull: false,
      defaultValue: PromoterStatus.ACTIVE
    }
  },
  {
    sequelize,
    modelName: 'Promoter',
    tableName: 'promoters',
    indexes: [
      { fields: ['userId'], unique: true },
      { fields: ['merchantId'] },
      { fields: ['status'] },
      { fields: ['level'] }
    ]
  }
);

export default Promoter;