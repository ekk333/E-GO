import Role from './Role';
import Permission from './Permission';
import User from './User';
import Merchant from './Merchant';
import Product from './Product';
import Order from './Order';
import Promoter from './Promoter';

const models = {
  Role,
  Permission,
  User,
  Merchant,
  Product,
  Order,
  Promoter
};

Object.keys(models).forEach((modelName) => {
  if (models[modelName as keyof typeof models].associate) {
    (models[modelName as keyof typeof models] as any).associate(models);
  }
});

export { Role, Permission, User, Merchant, Product, Order, Promoter };
export default models;