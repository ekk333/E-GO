import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { IMerchant, MerchantStatus } from '../types';

interface MerchantCreationAttributes extends Optional<IMerchant, 'id' | 'createdAt' | 'updatedAt'> {}

class Merchant extends Model<IMerchant, MerchantCreationAttributes> implements IMerchant {
  public id!: number;
  public name!: string;
  public contactName!: string;
  public contactPhone!: string;
  public email!: string;
  public businessLicense?: string;
  public status!: MerchantStatus;
  public packageId?: number;
  public commissionRate!: number;
  public balance!: number;
  public frozenBalance!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Merchant.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    contactName: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    contactPhone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    businessLicense: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(...Object.values(MerchantStatus)),
      allowNull: false,
      defaultValue: MerchantStatus.PENDING
    },
    packageId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    commissionRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    },
    balance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    frozenBalance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    modelName: 'Merchant',
    tableName: 'merchants',
    indexes: [
      { fields: ['status'] },
      { fields: ['email'] },
      { fields: ['contactPhone'] }
    ]
  }
);

export default Merchant;