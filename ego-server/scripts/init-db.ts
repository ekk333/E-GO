import sequelize from '../src/config/database';

const initDatabase = async () => {
  try {
    console.log('🔄 Starting database synchronization...');
    
    await sequelize.sync({ force: false, alter: true });
    
    console.log('✅ Database tables synchronized successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

initDatabase();