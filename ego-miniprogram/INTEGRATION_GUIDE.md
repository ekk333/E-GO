# 微信小程序后端对接指南

## 📋 对接清单

✅ **已完成配置项：**
- [x] 创建请求封装工具 (`utils/request.js`)
- [x] 配置环境变量 (`config.js`)
- [x] 实现认证服务 (`utils/auth.js`)
- [x] 封装API接口 (`api/index.js`)
- [x] 更新全局配置 (`app.js`)

---

## 🔧 快速开始

### 1. 修改后端地址

编辑 `config.js` 文件，将 `baseUrl` 改为你的实际后端地址：

```javascript
module.exports = {
  env: 'development',

  // 开发环境：本地后端
  baseUrl: 'http://localhost:3000/api',

  // 生产环境（部署后修改）
  // baseUrl: 'https://your-domain.com/api',
  
  // ...其他配置
};
```

### 2. 启动后端服务

```bash
cd ego-server
npm run dev
# 服务将在 http://localhost:3000 启动
```

---

## 📱 使用示例

### 示例1：用户登录

**文件**: `pages/login/index.js`

```javascript
const AuthService = require('../../utils/auth');

Page({
  data: {
    username: '',
    password: ''
  },

  handleLogin() {
    const { username, password } = this.data;

    if (!username || !password) {
      wx.showToast({ title: '请输入用户名和密码', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '登录中...' });

    AuthService.login(username, password)
      .then(res => {
        console.log('登录成功:', res);
        wx.hideLoading();
        wx.showToast({ title: '登录成功', icon: 'success' });

        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }, 1500);
      })
      .catch(err => {
        console.error('登录失败:', err);
        wx.hideLoading();
      });
  }
});
```

### 示例2：获取商品列表

**文件**: `pages/index/index.js`

```javascript
const api = require('../../api');

Page({
  data: {
    products: [],
    loading: false
  },

  onLoad() {
    this.loadProducts();
  },

  loadProducts() {
    this.setData({ loading: true });

    api.product.getList({ page: 1, pageSize: 10 })
      .then(res => {
        console.log('商品列表:', res.data);
        this.setData({
          products: res.data.list,
          loading: false
        });
      })
      .catch(err => {
        console.error('获取商品失败:', err);
        this.setData({ loading: false });

        // 如果API失败，使用Mock数据作为fallback
        this.loadMockProducts();
      });
  },

  loadMockProducts() {
    const app = getApp();
    this.setData({
      products: app.globalData.homepageProducts
    });
  }
});
```

### 示例3：创建订单

**文件**: `pages/order/confirm.js`

```javascript
const api = require('../../api');

Page({
  data: {
    productId: null,
    productInfo: null,
    addressList: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ productId: options.id });
      this.loadProductDetail(options.id);
      this.loadAddressList();
    }
  },

  loadProductDetail(id) {
    api.product.getDetail(id)
      .then(res => {
        this.setData({ productInfo: res.data });
      });
  },

  loadAddressList() {
    api.address.getList()
      .then(res => {
        this.setData({ addressList: res.data.list || [] });
      });
  },

  submitOrder() {
    const { productInfo, addressId } = this.data;

    if (!addressId) {
      wx.showToast({ title: '请选择收货地址', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    api.order.create({
      merchantId: productInfo.merchantId,
      productId: productInfo.id,
      amount: productInfo.price,
      shippingAddress: this.getSelectedAddress(),
      remark: this.data.remark
    })
      .then(res => {
        wx.hideLoading();
        wx.showToast({ title: '下单成功', icon: 'success' });

        setTimeout(() => {
          wx.redirectTo({
            url: `/pages/order/detail?id=${res.data.id}`
          });
        }, 1500);
      })
      .catch(err => {
        wx.hideLoading();
        console.error('下单失败:', err);
      });
  }
});
```

### 示例4：推广员查看佣金

**文件**: `pages/leader/commission/index.js`

```javascript
const api = require('../../api');
const AuthService = require('../../utils/auth');

Page({
  data: {
    commissionData: null,
    loading: true
  },

  onLoad() {
    if (!AuthService.isPromoter()) {
      wx.showToast({ title: '您不是推广员', icon: 'none' });
      return;
    }

    this.loadCommissionData();
  },

  loadCommissionData() {
    api.promoter.getCommission({
      startDate: '2026-01-01',
      endDate: '2026-12-31'
    })
      .then(res => {
        console.log('佣金数据:', res.data);
        this.setData({
          commissionData: res.data,
          loading: false
        });
      })
      .catch(err => {
        console.error('获取佣金失败:', err);
        this.setData({ loading: false });
      });
  },

  withdraw() {
    const amount = this.data.withdrawAmount;

    if (!amount || amount <= 0) {
      wx.showToast({ title: '请输入提现金额', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认提现',
      content: `确定要提现 ¥${amount} 吗？`,
      success: (res) => {
        if (res.confirm) {
          this.doWithdraw(amount);
        }
      }
    });
  },

  doWithdraw(amount) {
    wx.showLoading({ title: '处理中...' });

    api.promoter.withdraw({ amount })
      .then(res => {
        wx.hideLoading();
        wx.showToast({ title: '申请已提交', icon: 'success' });
        this.loadCommissionData();
      })
      .catch(err => {
        wx.hideLoading();
        console.error('提现失败:', err);
      });
  }
});
```

### 示例5：商家后台数据看板

**文件**: `pages/merchant/data/dashboard.js`

```javascript
const api = require('../../api');
const AuthService = require('../../utils/auth');

Page({
  data: {
    stats: null,
    recentOrders: []
  },

  onLoad() {
    if (!AuthService.isMerchant()) {
      wx.showToast({ title: '无权限访问', icon: 'none' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    this.loadDashboardData();
  },

  onShow() {
    this.loadDashboardData();
  },

  loadDashboardData() {
    Promise.all([
      api.merchant.getStats(),
      api.merchant.getOrders({ page: 1, pageSize: 5 })
    ])
      .then(([statsRes, ordersRes]) => {
        this.setData({
          stats: statsRes.data,
          recentOrders: ordersRes.data.list || []
        });
      })
      .catch(err => {
        console.error('加载数据失败:', err);
      });
  }
});
```

---

## 🔐 认证流程

### Token管理机制

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   登录页面   │ ──> │   后端API    │ ──> │  本地存储   │
│             │     │              │     │             │
│ 输入账号密码 │     │ POST /login  │     │ token       │
│             │     │              │     │ refreshToken │
│             │     │ 返回Token    │     │ userInfo    │
└─────────────┘     └──────────────┘     └─────────────┘
                                                │
                                                ▼
                                        ┌─────────────┐
                                        │ 后续请求自动 │
                                        │ 携带Token    │
                                        └─────────────┘
```

### Token存储位置

| 数据 | Storage Key | 说明 |
|------|-------------|------|
| AccessToken | `token` | API请求认证令牌 (24小时有效) |
| RefreshToken | `refreshToken` | 刷新令牌 (7天有效) |
| 用户信息 | `userInfo` | 当前登录用户对象 |
| 商家ID | `merchantId` | 多租户标识 |

---

## 🌐 环境切换

### 开发环境 vs 生产环境

**config.js** 配置示例：

```javascript
module.exports = {
  env: 'development',

  // 根据环境选择不同的baseUrl
  baseUrl: (() => {
    const accountInfo = wx.getAccountInfoSync();

    if (accountInfo.miniProgram.envVersion === 'develop') {
      return 'http://localhost:3000/api';  // 开发版
    } else if (accountInfo.miniProgram.envVersion === 'trial') {
      return 'https://test-api.ego.com/api';  // 体验版
    } else {
      return 'https://api.ego.com/api';  // 正式版
    }
  })()
};
```

**微信开发者工具设置：**

1. 打开「详情」→「本地设置」
2. 勾选「不校验合法域名...」（开发阶段）
3. 或在微信公众平台添加合法域名

---

## ⚠️ 注意事项

### 1. 域名白名单

小程序正式发布前，必须在[微信公众平台](https://mp.weixin.qq.com)配置合法域名：

```
request合法域名:
- https://your-api-domain.com (你的后端域名)

uploadFile合法域名:
- https://your-api-domain.com
```

### 2. 本地开发调试

开发阶段需要在微信开发者工具中：
- 「详情」→「本地设置」→ 勾选「不校验合法域名、web-view（业务域名）、TLS版本以及HTTPS证书」

### 3. Mock数据降级策略

当前代码保留了原有的硬编码Mock数据作为 **Fallback机制**：

```javascript
// 优先使用API，失败时使用Mock数据
api.product.getList()
  .then(res => {
    this.setData({ products: res.data.list });
  })
  .catch(() => {
    // API失败时使用本地Mock数据
    const app = getApp();
    this.setData({ products: app.globalData.homepageProducts });
  });
```

这样即使后端暂时不可用，小程序仍可正常展示。

### 4. 错误处理建议

所有API调用都应该使用 `.catch()` 处理错误：

```javascript
api.order.getList()
  .then(res => {
    // 成功处理
  })
  .catch(err => {
    // 错误处理：显示提示或使用缓存数据
    console.error('API Error:', err);

    if (err.code === 401) {
      // Token过期，重新登录
      wx.reLaunch({ url: '/pages/login/index' });
    } else {
      // 其他错误，显示友好提示
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
    }
  });
```

---

## 📂 文件结构总览

```
ego-miniprogram/
├── config.js                    # ✅ 新增 - 全局配置
├── app.js                       # ✅ 已更新 - 引入配置
├── utils/
│   ├── request.js               # ✅ 新增 - HTTP请求封装
│   ├── auth.js                  # ✅ 新增 - 认证服务
│   └── message.js               # 已有 - 消息服务
├── api/
│   └── index.js                 # ✅ 新增 - API接口封装
├── pages/
│   ├── login/index.js           # 需更新 - 对接登录API
│   ├── index/index.js           # 需更新 - 对接首页API
│   ├── order/                   # 需更新 - 对接订单API
│   ├── merchant/                # 需更新 - 对接商家API
│   └── leader/                  # 需更新 - 对接推广员API
```

---

## 🚀 下一步操作

1. **启动后端服务**
   ```bash
   cd ego-server
   npm run dev
   ```

2. **测试连接**
   - 在小程序登录页输入测试账号
   - 查看控制台日志确认API调用成功

3. **逐步替换各页面**
   - 从核心页面开始：登录 → 首页 → 商品详情 → 订单
   - 保留Mock数据作为降级方案

4. **生产环境部署**
   - 购买域名并配置SSL证书
   - 在微信公众平台添加合法域名
   - 修改 `config.js` 中的 `baseUrl`

---

## 💡 技术支持

如有问题，检查以下几点：

1. ✅ 后端服务是否正常运行 (`http://localhost:3000/api/health`)
2. ✅ 小程序是否勾选了「不校验合法域名」
3. ✅ `config.js` 中 `baseUrl` 是否正确
4. ✅ 控制台是否有错误信息
5. ✅ Network面板是否显示请求发送成功

---

**🎉 现在你的小程序已经具备完整的后端对接能力了！只需按上述步骤配置即可连接到 ego-server 后端服务。**