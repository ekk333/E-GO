Page({
  data: {
    isLoggedIn: false,
    merchantInfo: null,
    isAdmin: false,
    permissions: [],

    activeTab: 'dashboard',
    tabs: [
      { id: 'dashboard', name: '工作台', icon: '📊' },
      { id: 'order', name: '订单', icon: '📋' },
      { id: 'product', name: '商品', icon: '📦' },
      { id: 'finance', name: '财务', icon: '💰' },
      { id: 'data', name: '数据', icon: '📈' },
      { id: 'store', name: '店铺', icon: '🏪' },
      { id: 'marketing', name: '营销', icon: '🎁' }
    ],

    dashboard: {
      todayOrders: 0,
      todaySales: '0.00',
      todayCommission: '0.00',
      pendingOrders: 0,
      pendingVerify: 0,
      lowStock: 0,
      pendingAfterSale: 0
    },

    orderList: [],
    orderTabs: [
      { id: 'all', name: '全部' },
      { id: 'pending', name: '待处理' },
      { id: 'verified', name: '已核销' },
      { id: 'completed', name: '已完成' },
      { id: 'refund', name: '退款/售后' }
    ],
    currentOrderTab: 'all',

    productList: [],
    productTabs: [
      { id: 'all', name: '全部' },
      { id: 'onsale', name: '上架' },
      { id: 'offline', name: '下架' }
    ],
    currentProductTab: 'all',

    showVerifyModal: false,
    verifyOrder: null,
    verifyCode: '',

    showAddProduct: false,
    newProduct: {
      name: '',
      price: '',
      stock: '',
      category: ''
    }
  },

  onLoad(options) {
    this.checkMerchantLogin();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: -1 });
    }
    this.checkMerchantLogin();
    if (this.data.isLoggedIn) {
      this.loadDashboard();
      this.loadOrders();
      this.loadProducts();
    }
  },

  onUnload() {
    this.updateActivityTime();
  },

  checkMerchantLogin() {
    try {
      const session = wx.getStorageSync('merchantSession');
      if (session && session.isLoggedIn) {
        const now = Date.now();
        const lastActivity = session.lastActivityTime || 0;
        const thirtyMinutes = 30 * 60 * 1000;

        if (now - lastActivity >= thirtyMinutes) {
          wx.removeStorageSync('merchantSession');
          wx.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
          wx.redirectTo({ url: '/pages/merchant/login' });
          return;
        }

        this.setData({
          isLoggedIn: true,
          merchantInfo: session,
          isAdmin: session.role === 'admin',
          permissions: session.permissions || []
        });
        this.updateActivityTime();
      } else {
        this.setData({ isLoggedIn: false });
        wx.redirectTo({ url: '/pages/merchant/login' });
      }
    } catch (e) {
      console.error('检查商家登录状态失败', e);
      wx.redirectTo({ url: '/pages/merchant/login' });
    }
  },

  updateActivityTime() {
    try {
      const session = wx.getStorageSync('merchantSession');
      if (session && session.isLoggedIn) {
        session.lastActivityTime = Date.now();
        wx.setStorageSync('merchantSession', session);
      }
    } catch (e) {}
  },

  hasPermission(permission) {
    if (this.data.isAdmin) return true;
    return this.data.permissions.includes(permission);
  },

  switchTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({ activeTab: tabId });
  },

  loadDashboard() {
    try {
      const orders = wx.getStorageSync('merchantOrders') || [];
      const today = new Date().toDateString();
      const todayOrders = orders.filter(o =>
        new Date(o.createTime).toDateString() === today
      );

      const pendingOrders = orders.filter(o => o.status === 'pending');
      const pendingVerify = orders.filter(o => o.status === 'verified').length;

      const products = wx.getStorageSync('merchantProducts') || [];
      const lowStock = products.filter(p => p.stock < 10).length;

      const afterSales = wx.getStorageSync('merchantAfterSales') || [];
      const pendingAfterSale = afterSales.filter(a => a.status === 'pending').length;

      this.setData({
        dashboard: {
          todayOrders: todayOrders.length,
          todaySales: todayOrders.reduce((sum, o) => sum + o.amount, 0).toFixed(2),
          todayCommission: (todayOrders.reduce((sum, o) => sum + o.amount, 0) * 0.05).toFixed(2),
          pendingOrders: pendingOrders.length,
          pendingVerify: pendingVerify,
          lowStock: lowStock,
          pendingAfterSale: pendingAfterSale
        }
      });
    } catch (e) {}
  },

  loadOrders() {
    try {
      const orders = wx.getStorageSync('merchantOrders') || this.getMockOrders();
      this.setData({ orderList: orders });
    } catch (e) {}
  },

  getMockOrders() {
    return [
      {
        id: 1,
        orderNo: 'MG202604050001',
        status: 'pending',
        statusText: '待核销',
        amount: 199.00,
        createTime: '2026-04-05 10:30:00',
        pickupCode: '876543',
        customerName: '张三',
        productCount: 2
      },
      {
        id: 2,
        orderNo: 'MG202604050002',
        status: 'verified',
        statusText: '已核销',
        amount: 68.00,
        createTime: '2026-04-05 09:15:00',
        pickupCode: '112233',
        customerName: '李四',
        productCount: 1
      },
      {
        id: 3,
        orderNo: 'MG202604050003',
        status: 'completed',
        statusText: '已完成',
        amount: 328.00,
        createTime: '2026-04-04 16:45:00',
        pickupCode: '556677',
        customerName: '王五',
        productCount: 3
      }
    ];
  },

  loadProducts() {
    try {
      const products = wx.getStorageSync('merchantProducts') || this.getMockProducts();
      this.setData({ productList: products });
    } catch (e) {}
  },

  getMockProducts() {
    return [
      {
        id: 1,
        name: '2024新款轻奢风家居服套装女式睡衣',
        price: 199.00,
        stock: 23,
        sales: 156,
        status: 'onsale',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=loungewear%20home%20clothes%20main&image_size=square'
      },
      {
        id: 2,
        name: '简约现代抽绳束脚裤',
        price: 89.00,
        stock: 5,
        sales: 89,
        status: 'onsale',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20pants&image_size=square'
      },
      {
        id: 3,
        name: '轻便折叠双肩背包',
        price: 129.00,
        stock: 0,
        sales: 45,
        status: 'offline',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=backpack%20foldable&image_size=square'
      }
    ];
  },

  switchOrderTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({ currentOrderTab: tabId });
  },

  switchProductTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({ currentProductTab: tabId });
  },

  showVerifyOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    const order = this.data.orderList.find(o => o.id === orderId);
    if (order) {
      this.setData({
        showVerifyModal: true,
        verifyOrder: order,
        verifyCode: ''
      });
    }
  },

  hideVerifyModal() {
    this.setData({
      showVerifyModal: false,
      verifyOrder: null,
      verifyCode: ''
    });
  },

  bindVerifyCodeInput(e) {
    this.setData({ verifyCode: e.detail.value });
  },

  confirmVerify() {
    const { verifyOrder, verifyCode } = this.data;
    if (!verifyCode) {
      wx.showToast({ title: '请输入核销码', icon: 'none' });
      return;
    }

    if (verifyCode !== verifyOrder.pickupCode) {
      wx.showToast({ title: '核销码错误', icon: 'none' });
      return;
    }

    try {
      let orders = wx.getStorageSync('merchantOrders') || [];
      const index = orders.findIndex(o => o.id === verifyOrder.id);
      if (index > -1) {
        orders[index].status = 'completed';
        orders[index].statusText = '已完成';
        orders[index].verifyTime = new Date().toLocaleString();
        wx.setStorageSync('merchantOrders', orders);
        this.loadOrders();
        this.loadDashboard();
        wx.showToast({ title: '核销成功', icon: 'success' });
      }
    } catch (e) {}

    this.hideVerifyModal();
  },

  goToOrderDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/merchant/order/detail?id=${orderId}` });
  },

  goToAllOrders() {
    wx.navigateTo({ url: '/pages/merchant/order/list' });
  },

  goToVerify() {
    wx.navigateTo({ url: '/pages/merchant/order/verify' });
  },

  goToVerifyLogs() {
    wx.navigateTo({ url: '/pages/merchant/order/log' });
  },

  goToExport() {
    wx.navigateTo({ url: '/pages/merchant/order/list?export=1' });
  },

  goToAllProducts() {
    wx.navigateTo({ url: '/pages/merchant/product/list' });
  },

  goToReviews() {
    wx.navigateTo({ url: '/pages/merchant/product/reviews' });
  },

  goToCategories() {
    wx.navigateTo({ url: '/pages/merchant/category/index' });
  },

  goToEditProduct(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/merchant/product/add?id=' + productId });
  },

  goToAddProduct() {
    wx.navigateTo({ url: '/pages/merchant/product/add' });
  },

  toggleProductStatus(e) {
    const productId = e.currentTarget.dataset.id;
    if (!this.hasPermission('product_status')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }

    try {
      let products = wx.getStorageSync('merchantProducts') || [];
      const index = products.findIndex(p => p.id === productId);
      if (index > -1) {
        products[index].status = products[index].status === 'onsale' ? 'offline' : 'onsale';
        wx.setStorageSync('merchantProducts', products);
        this.loadProducts();
        wx.showToast({ title: '操作成功', icon: 'success' });
      }
    } catch (e) {}
  },

  goToFinance() {
    if (!this.hasPermission('finance')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/finance/index' });
  },

  goToWithdraw() {
    if (!this.hasPermission('finance')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/finance/withdraw' });
  },

  goToFinanceDetail() {
    if (!this.hasPermission('finance')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/finance/detail' });
  },

  goToFinanceReport() {
    if (!this.hasPermission('finance')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/finance/report' });
  },

  goToDataDashboard() {
    wx.navigateTo({ url: '/pages/merchant/data/dashboard' });
  },

  goToDataProduct() {
    wx.navigateTo({ url: '/pages/merchant/data/product' });
  },

  goToDataUser() {
    wx.navigateTo({ url: '/pages/merchant/data/user' });
  },

  goToMarketing() {
    wx.navigateTo({ url: '/pages/merchant/marketing/index' });
  },

  goToGroupBuy() {
    wx.navigateTo({ url: '/pages/merchant/marketing/group' });
  },

  goToSeckill() {
    wx.navigateTo({ url: '/pages/merchant/marketing/seckill' });
  },

  goToCoupon() {
    wx.navigateTo({ url: '/pages/merchant/marketing/coupon' });
  },

  goToPromotion() {
    wx.navigateTo({ url: '/pages/merchant/marketing/promotion' });
  },

  goToStoreSettings() {
    if (!this.hasPermission('store_setting')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/store/index' });
  },

  goToAfterSale() {
    wx.navigateTo({ url: '/pages/merchant/after-sale/list' });
  },

  goToPermission() {
    if (!this.hasPermission('permission')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/permission/index' });
  },

  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出商家中心吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('merchantSession');
          wx.showToast({ title: '已退出', icon: 'success' });
          setTimeout(() => {
            wx.redirectTo({ url: '/pages/merchant/login' });
          }, 1000);
        }
      }
    });
  },

  goToVerifyList() {
    wx.navigateTo({ url: '/pages/merchant/order/verify' });
  },

  goToSubAccount() {
    if (!this.hasPermission('sub_account')) {
      wx.showToast({ title: '您没有此操作权限', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/merchant/store/subaccount' });
  },

  goToCustomerService() {
    wx.navigateTo({ url: '/pages/merchant/service/account' });
  },

  onShareAppMessage() {
    return {
      title: '商家中心',
      path: '/pages/merchant/index'
    };
  }
});