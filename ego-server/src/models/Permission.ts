import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { IPermission } from '../types';

interface PermissionCreationAttributes extends Optional<IPermission, 'id' | 'createdAt'> {}

class Permission extends Model<IPermission, PermissionCreationAttributes> implements IPermission {
  public id!: number;
  public name!: string;
  public code!: string;
  public module!: string;
  public description?: string;
  public readonly createdAt!: Date;

  static associate(models: any) {
    Permission.belongsToMany(models.Role, {
      through: 'role_permissions',
      as: 'roles',
      foreignKey: 'permissionId',
      otherKey: 'roleId'
    });
  }
}

Permission.init(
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
    code: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    module: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    description: {
      type: DataTypes.STRING(200),
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Permission',
    tableName: 'permissions'
  }
);

export default Permission;