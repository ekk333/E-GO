import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { IRole } from '../types';

interface RoleCreationAttributes extends Optional<IRole, 'id' | 'createdAt' | 'updatedAt'> {}

class Role extends Model<IRole, RoleCreationAttributes> implements IRole {
  public id!: number;
  public name!: string;
  public code!: string;
  public description?: string;
  public permissions!: string[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  static associate(models: any) {
    Role.hasMany(models.User, { foreignKey: 'roleId', as: 'users' });
  }
}

Role.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    permissions: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: []
    }
  },
  {
    sequelize,
    modelName: 'Role',
    tableName: 'roles'
  }
);

export default Role;