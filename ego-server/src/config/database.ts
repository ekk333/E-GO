import { Sequelize } from 'sequelize';
import config from './index';

const sequelize = new Sequelize(config.database.name, config.database.user, config.database.password, {
  host: config.database.host,
  port: config.database.port,
  dialect: 'mysql',
  pool: config.database.pool,
  logging: config.database.logging ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true,
    paranoid: true
  },
  dialectOptions: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    supportBigNumbers: true,
    bigNumberStrings: true
  }
});

export default sequelize;

export const testConnection = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
    throw error;
  }
};