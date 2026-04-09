import request from 'supertest';
import app from '../app';
import { sequelize } from '../config/database';
import User from '../models/User';
import Merchant from '../models/Merchant';
import Product from '../models/Product';
import Order from '../models/Order';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config';

describe('Auth API', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Test123456',
          phone: '13800138000'
        });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe(201);
      expect(res.body.message).toBe('Registration successful');
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.tokens).toBeDefined();
      expect(res.body.data.tokens.accessToken).toBeDefined();
      expect(res.body.data.tokens.refreshToken).toBeDefined();
    });

    it('should return error for duplicate email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser2',
          email: 'test@example.com',
          password: 'Test123456'
        });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser3',
          email: 'test@example.com',
          password: 'Test123456'
        });

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'test@example.com',
          password: 'Test123456'
        });

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(200);
      expect(res.body.message).toBe('Login successful');
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.tokens).toBeDefined();
    });

    it('should return error for invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('Invalid credentials');
    });
  });

  describe('GET /api/auth/profile', () => {
    it('should get user profile with valid token', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'test@example.com',
          password: 'Test123456'
        });

      const token = loginRes.body.data.tokens.accessToken;

      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(200);
      expect(res.body.data.username).toBe('testuser');
      expect(res.body.data.email).toBe('test@example.com');
    });

    it('should return error without token', async () => {
      const res = await request(app)
        .get('/api/auth/profile');

      expect(res.status).toBe(401);
    });
  });
});

describe('User API (Super Admin)', () => {
  let adminToken: string;
  let testUserId: number;

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash('Admin123456', 12);
    const admin = await User.create({
      username: 'admin',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE'
    });

    adminToken = jwt.sign(
      { userId: admin.id, role: 'SUPER_ADMIN' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );

    const user = await User.create({
      username: 'regularuser',
      email: 'regular@test.com',
      password: hashedPassword,
      role: 'MERCHANT_STAFF',
      status: 'ACTIVE'
    });

    testUserId = user.id;
  });

  describe('GET /api/admin/users', () => {
    it('should get all users', async () => {
      const res = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(200);
      expect(res.body.data.list).toBeDefined();
      expect(res.body.data.total).toBeDefined();
      expect(Array.isArray(res.body.data.list)).toBe(true);
    });
  });

  describe('GET /api/admin/users/:id', () => {
    it('should get user by id', async () => {
      const res = await request(app)
        .get(`/api/admin/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(testUserId);
      expect(res.body.data.username).toBe('regularuser');
    });
  });

  describe('PATCH /api/admin/users/:id/status', () => {
    it('should update user status', async () => {
      const res = await request(app)
        .patch(`/api/admin/users/${testUserId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'INACTIVE' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('INACTIVE');
    });
  });
});

describe('Merchant API', () => {
  let adminToken: string;

  beforeAll(async () => {
    const admin = await User.findOne({ where: { role: 'SUPER_ADMIN' } });
    adminToken = jwt.sign(
      { userId: admin!.id, role: 'SUPER_ADMIN' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );
  });

  describe('POST /api/admin/merchants', () => {
    it('should create new merchant', async () => {
      const res = await request(app)
        .post('/api/admin/merchants')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Merchant',
          contactName: 'John Doe',
          contactPhone: '13900139000',
          email: 'merchant@test.com',
          adminUsername: 'merchant_admin',
          adminEmail: 'merchant_admin@test.com',
          adminPassword: 'Merchant123456'
        });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe(201);
      expect(res.body.data.merchant).toBeDefined();
      expect(res.body.data.adminUser).toBeDefined();
      expect(res.body.data.merchant.name).toBe('Test Merchant');
    });
  });

  describe('GET /api/admin/merchants', () => {
    it('should get all merchants', async () => {
      const res = await request(app)
        .get('/api/admin/merchants')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.list).toBeDefined();
      expect(Array.isArray(res.body.data.list)).toBe(true);
    });
  });
});

describe('Product API', () => {
  let merchantToken: string;
  let merchantId: number;

  beforeAll(async () => {
    const merchant = await Merchant.findOne();
    if (merchant) {
      merchantId = merchant.id;
      
      const user = await User.create({
        username: 'merchant_user',
        email: 'merchant_user@test.com',
        password: await bcrypt.hash('Test123456', 12),
        role: 'MERCHANT_ADMIN',
        status: 'ACTIVE',
        tenantId: merchantId
      });

      merchantToken = jwt.sign(
        { userId: user.id, role: 'MERCHANT_ADMIN', tenantId: merchantId },
        config.jwt.secret,
        { expiresIn: '1h' }
      );
    }
  });

  describe('POST /api/admin/products', () => {
    it('should create product for merchant', async () => {
      const res = await request(app)
        .post('/api/admin/products')
        .set('Authorization', `Bearer ${merchantToken}`)
        .set('X-Tenant-Id', String(merchantId))
        .send({
          name: 'Test Product',
          description: 'A test product description',
          categoryId: 1,
          price: 99.99,
          stock: 100,
          images: []
        });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe(201);
      expect(res.body.data.name).toBe('Test Product');
      expect(res.body.data.price).toBe('99.99');
    });
  });

  describe('GET /api/admin/products', () => {
    it('should get products list', async () => {
      const res = await request(app)
        .get('/api/admin/products')
        .set('Authorization', `Bearer ${merchantToken}`)
        .set('X-Tenant-Id', String(merchantId));

      expect(res.status).toBe(200);
      expect(res.body.data.list).toBeDefined();
    });
  });
});

describe('Order API', () => {
  let userToken: string;
  let productId: number;
  let merchantId: number;

  beforeAll(async () => {
    const product = await Product.findOne();
    if (product) {
      productId = product.id;
      merchantId = product.merchantId;
    }

    const user = await User.create({
      username: 'customer',
      email: 'customer@test.com',
      password: await bcrypt.hash('Customer123456', 12),
      role: 'PROMOTER',
      status: 'ACTIVE'
    });

    userToken = jwt.sign(
      { userId: user.id, role: 'PROMOTER' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );
  });

  describe('POST /api/admin/orders', () => {
    it('should create new order', async () => {
      const res = await request(app)
        .post('/api/admin/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          userId: 1,
          merchantId,
          productId,
          amount: 99.99,
          shippingAddress: 'Test Address 123',
          remark: 'Test order'
        });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe(201);
      expect(res.body.data.orderNo).toBeDefined();
      expect(res.body.data.status).toBe('PENDING_PAYMENT');
    });
  });

  describe('GET /api/admin/orders', () => {
    it('should get orders list', async () => {
      const res = await request(app)
        .get('/api/admin/orders')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.list).toBeDefined();
    });
  });
});

describe('Health Check', () => {
  it('should return server health status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.code).toBe(200);
    expect(res.body.message).toContain('running');
    expect(res.body.data.timestamp).toBeDefined();
    expect(res.body.data.uptime).toBeDefined();
  });
});