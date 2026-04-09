Page({
  data: {
    isLeader: false,

    tabs: [
      { id: 'all', name: '全部' },
      { id: 'pending_payment', name: '待付款' },
      { id: 'pending_pickup', name: '待自提' },
      { id: 'pending_receipt', name: '待收货' },
      { id: 'completed', name: '已完成' },
      { id: 'closed', name: '已关闭' },
      { id: 'group_order', name: '拼团订单' },
      { id: 'after_sale', name: '售后中' },
      { id: 'promotion', name: '推广订单', leaderOnly: true }
    ],
    activeTab: 'all',
    scrollLeft: 0,

    orders: [],
    filteredOrders: [],

    showFilter: false,
    filterOptions: {
      timeRange: 'all',
      amountRange: 'all',
      productType: 'all',
      promotionStatus: 'all'
    },

    searchKeyword: '',
    showSearch: false,

    showOrderActions: false,
    currentOrder: null,
    swipeIndex: -1,

    emptyState: {
      icon: '📦',
      text: '暂无订单',
      hint: '快去下单吧'
    }
  },

  onLoad(options) {
    this.checkUserRole();
    this.loadOrders();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 7 });
    }
    this.loadOrders();
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.isLeader) {
        this.setData({ isLeader: true });
      }
    } catch (e) {}
  },

  loadOrders() {
    try {
      const orders = wx.getStorageSync('orders') || this.getMockOrders();
      this.setData({
        orders,
        filteredOrders: this.filterOrdersByTab(orders, this.data.activeTab)
      });
    } catch (e) {
      console.error('加载订单失败', e);
    }
  },

  getMockOrders() {
    return [
      {
        id: 1,
        orderNo: 'DD202604010001',
        status: 'pending_payment',
        statusText: '待付款',
        statusDesc: '请在24小时内完成支付',
        createTime: '2026-04-05 10:30:00',
        payTime: null,
        pickupCode: null,
        totalAmount: 199.00,
        productTotal: 199.00,
        shippingFee: 0,
        discount: 0,
        payMethod: null,
        deliveryType: 'pickup',
        pickupPoint: {
          name: '易购社区小店自提点(南山店)',
          address: '南山区科技园南区A栋105',
          phone: '0755-12345678'
        },
        address: null,
        products: [
          {
            productId: 1,
            name: '2024新款轻奢风家居服套装女式睡衣',
            spec: '淡蓝色/M',
            price: 199.00,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=loungewear%20home%20clothes%20main&image_size=square',
            isHighCommission: true,
            commission: 15.00
          }
        ],
        isPromotion: false,
        groupInfo: null
      },
      {
        id: 2,
        orderNo: 'DD202604010002',
        status: 'pending_pickup',
        statusText: '待自提',
        statusDesc: '请到自提点取货',
        createTime: '2026-04-04 14:20:00',
        payTime: '2026-04-04 14:25:00',
        pickupCode: '87654321',
        totalAmount: 68.00,
        productTotal: 68.00,
        shippingFee: 0,
        discount: 0,
        payMethod: '微信支付',
        deliveryType: 'pickup',
        pickupPoint: {
          name: '易购社区小店自提点(南山店)',
          address: '南山区科技园南区A栋105',
          phone: '0755-12345678'
        },
        address: null,
        products: [
          {
            productId: 2,
            name: '新疆阿克苏冰糖心苹果',
            spec: '5斤装',
            price: 68.00,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20red%20apple%20with%20water%20droplets&image_size=square',
            isHighCommission: false,
            commission: 0
          }
        ],
        isPromotion: false,
        groupInfo: null
      },
      {
        id: 3,
        orderNo: 'DD202604010003',
        status: 'pending_receipt',
        statusText: '待收货',
        statusDesc: '商品配送中，请注意查收',
        createTime: '2026-04-03 09:15:00',
        payTime: '2026-04-03 09:20:00',
        pickupCode: null,
        totalAmount: 328.00,
        productTotal: 328.00,
        shippingFee: 0,
        discount: 20.00,
        payMethod: '微信支付',
        deliveryType: 'delivery',
        pickupPoint: null,
        address: {
          name: '张三',
          phone: '138****8888',
          province: '广东省',
          city: '深圳市',
          district: '南山区',
          detail: '科技园南路8号'
        },
        products: [
          {
            productId: 3,
            name: '五常大米稻花香2号',
            spec: '5kg装',
            price: 168.00,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rice%20grains%20in%20bowl&image_size=square',
            isHighCommission: false,
            commission: 0
          },
          {
            productId: 4,
            name: '农夫山泉550ml*24瓶',
            spec: '整箱',
            price: 36.00,
            quantity: 2,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=water%20bottles%20pack&image_size=square',
            isHighCommission: false,
            commission: 0
          },
          {
            productId: 5,
            name: '进口车厘子2斤装',
            spec: '2斤装',
            price: 124.00,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20cherries%20in%20box&image_size=square',
            isHighCommission: true,
            commission: 20.00
          }
        ],
        isPromotion: true,
        groupInfo: {
          isGroupOrder: true,
          groupLeader: '阳光小熊',
          countTowardsProgress: true
        },
        leaderCommission: 35.00
      },
      {
        id: 4,
        orderNo: 'DD202604010004',
        status: 'completed',
        statusText: '已完成',
        statusDesc: '交易已完成',
        createTime: '2026-04-01 16:45:00',
        payTime: '2026-04-01 16:50:00',
        pickupTime: '2026-04-02 10:30:00',
        pickupCode: '11223344',
        totalAmount: 88.00,
        productTotal: 88.00,
        shippingFee: 0,
        discount: 0,
        payMethod: '微信支付',
        deliveryType: 'pickup',
        pickupPoint: {
          name: 'E-GO自提点(南山店)',
          address: '南山区科技园南区A栋105',
          phone: '0755-12345678'
        },
        address: null,
        products: [
          {
            productId: 6,
            name: '精品居家拖鞋',
            spec: '米白色/39',
            price: 88.00,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=home%20slippers&image_size=square',
            isHighCommission: false,
            commission: 0
          }
        ],
        isPromotion: false,
        groupInfo: {
          isGroupOrder: true,
          groupLeader: '我',
          countTowardsProgress: true,
          isMyGroup: true
        }
      },
      {
        id: 5,
        orderNo: 'DD202604010005',
        status: 'after_sale',
        statusText: '售后中',
        statusDesc: '商家正在处理您的售后申请',
        createTime: '2026-03-30 11:00:00',
        payTime: '2026-03-30 11:05:00',
        pickupTime: null,
        pickupCode: null,
        totalAmount: 199.00,
        productTotal: 199.00,
        shippingFee: 0,
        discount: 0,
        payMethod: '微信支付',
        deliveryType: 'pickup',
        pickupPoint: {
          name: 'E-GO自提点(南山店)',
          address: '南山区科技园南区A栋105',
          phone: '0755-12345678'
        },
        address: null,
        products: [
          {
            productId: 7,
            name: '简约现代抽绳束脚裤',
            spec: '黑色/L',
            price: 199.00,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20pants&image_size=square',
            isHighCommission: false,
            commission: 0
          }
        ],
        isPromotion: false,
        afterSaleInfo: {
          type: '退货退款',
          status: '商家审核中',
          applyTime: '2026-04-02 15:30:00',
          refundAmount: 199.00
        }
      },
      {
        id: 6,
        orderNo: 'DD202604010006',
        status: 'closed',
        statusText: '已关闭',
        statusDesc: '订单已取消',
        createTime: '2026-03-29 08:00:00',
        closeTime: '2026-03-29 08:30:00',
        payTime: null,
        pickupCode: null,
        totalAmount: 59.90,
        productTotal: 59.90,
        shippingFee: 0,
        discount: 0,
        payMethod: null,
        deliveryType: 'pickup',
        pickupPoint: {
          name: 'E-GO自提点(南山店)',
          address: '南山区科技园南区A栋105',
          phone: '0755-12345678'
        },
        address: null,
        products: [
          {
            productId: 8,
            name: '轻便折叠双肩背包',
            spec: '灰色/默认',
            price: 59.90,
            quantity: 1,
            image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=backpack%20foldable&image_size=square',
            isHighCommission: false,
            commission: 0
          }
        ],
        isPromotion: false
      }
    ];
  },

  filterOrdersByTab(orders, tabId) {
    let filtered = orders;

    if (tabId === 'promotion') {
      filtered = orders.filter(o => o.isPromotion);
    } else if (tabId === 'group_order') {
      filtered = orders.filter(o => o.groupInfo && (o.groupInfo.isGroupOrder || o.orderType === 'group_join' || o.orderType === 'group_create'));
    } else if (tabId !== 'all') {
      filtered = orders.filter(o => o.status === tabId);
    }

    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase();
      filtered = filtered.filter(o =>
        o.orderNo.toLowerCase().includes(keyword) ||
        o.products.some(p => p.name.toLowerCase().includes(keyword))
      );
    }

    return filtered;
  },

  switchTab(e) {
    const tabId = e.currentTarget.dataset.id;
    const index = this.data.tabs.findIndex(t => t.id === tabId);
    const scrollLeft = Math.max(0, (index - 3) * 100);

    this.setData({
      activeTab: tabId,
      scrollLeft
    });

    this.applyFilters();
  },

  applyFilters() {
    let filtered = this.filterOrdersByTab(this.data.orders, this.data.activeTab);

    const { timeRange, amountRange, productType, promotionStatus } = this.data.filterOptions;

    if (timeRange !== 'all') {
      const now = Date.now();
      const ranges = {
        'week': 7 * 24 * 60 * 60 * 1000,
        'month': 30 * 24 * 60 * 60 * 1000,
        '3month': 90 * 24 * 60 * 60 * 1000
      };
      const range = ranges[timeRange];
      if (range) {
        filtered = filtered.filter(o => {
          const createTime = new Date(o.createTime).getTime();
          return now - createTime <= range;
        });
      }
    }

    if (amountRange !== 'all') {
      const ranges = {
        '0-50': [0, 50],
        '50-100': [50, 100],
        '100-200': [100, 200],
        '200+': [200, Infinity]
      };
      const range = ranges[amountRange];
      if (range) {
        filtered = filtered.filter(o =>
          o.totalAmount >= range[0] && o.totalAmount < range[1]
        );
      }
    }

    if (this.data.isLeader && promotionStatus !== 'all') {
      filtered = filtered.filter(o =>
        promotionStatus === 'promoted' ? o.isPromotion : !o.isPromotion
      );
    }

    this.setData({ filteredOrders: filtered });
  },

  toggleFilter() {
    this.setData({ showFilter: !this.data.showFilter });
  },

  setFilter(e) {
    const { type, value } = e.currentTarget.dataset;
    const filterOptions = { ...this.data.filterOptions, [type]: value };
    this.setData({ filterOptions });
  },

  resetFilters() {
    this.setData({
      filterOptions: {
        timeRange: 'all',
        amountRange: 'all',
        productType: 'all',
        promotionStatus: 'all'
      }
    });
  },

  applyFilterAndClose() {
    this.applyFilters();
    this.setData({ showFilter: false });
  },

  toggleSearch() {
    this.setData({ showSearch: !this.data.showSearch });
    if (!this.data.showSearch) {
      this.setData({ searchKeyword: '' });
      this.applyFilters();
    }
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  onSearchConfirm() {
    this.applyFilters();
  },

  clearSearch() {
    this.setData({ searchKeyword: '' });
    this.applyFilters();
  },

  viewOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/order/detail?id=${orderId}` });
  },

  showActions(e) {
    const orderId = e.currentTarget.dataset.id;
    const order = this.data.orders.find(o => o.id === orderId);
    this.setData({
      showOrderActions: true,
      currentOrder: order
    });
  },

  hideActions() {
    this.setData({
      showOrderActions: false,
      currentOrder: null
    });
  },

  swipeDelete(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ swipeIndex: index });
  },

  cancelSwipe() {
    this.setData({ swipeIndex: -1 });
  },

  cancelOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该订单吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateOrderStatus(orderId, 'closed', '已关闭', '订单已取消');
          wx.showToast({ title: '订单已取消', icon: 'success' });
        }
      }
    });
  },

  applyAfterSale(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/after-sale/apply?orderId=${orderId}` });
  },

  confirmReceipt(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认收货',
      content: '确定已经收到商品吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateOrderStatus(orderId, 'completed', '已完成', '交易已完成');
          wx.showToast({ title: '已确认收货', icon: 'success' });
        }
      }
    });
  },

  payOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.showToast({ title: '支付成功', icon: 'success' });
    this.updateOrderStatus(orderId, 'pending_pickup', '待自提', '请到自提点取货');
  },

  remindDelivery(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.showToast({ title: '已提醒商家发货', icon: 'success' });
  },

  buyAgain(e) {
    const orderId = e.currentTarget.dataset.id;
    const order = this.data.orders.find(o => o.id === orderId);
    if (order) {
      order.products.forEach(product => {
        wx.navigateTo({
          url: `/pages/product/detail?id=${product.productId}`
        });
      });
    }
  },

  copyOrderNo(e) {
    const orderNo = e.currentTarget.dataset.no;
    wx.setClipboardData({
      data: orderNo,
      success: () => {
        wx.showToast({ title: '订单号已复制', icon: 'success' });
      }
    });
  },

  updateOrderStatus(orderId, status, statusText, statusDesc) {
    try {
      let orders = wx.getStorageSync('orders') || [];
      const index = orders.findIndex(o => o.id === orderId);
      if (index > -1) {
        orders[index] = {
          ...orders[index],
          status,
          statusText,
          statusDesc,
          closeTime: status === 'closed' ? new Date().toLocaleString() : orders[index].closeTime
        };
        wx.setStorageSync('orders', orders);
        this.setData({ orders });
        this.applyFilters();
      }
    } catch (e) {}
  },

  goShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  onShareAppMessage() {
    return {
      title: '我的订单',
      path: '/pages/order/list'
    };
  }
});