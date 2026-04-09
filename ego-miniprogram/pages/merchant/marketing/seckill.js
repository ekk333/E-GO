Page({
  data: {
    activities: [],
    filteredActivities: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'ongoing', name: '进行中' },
      { id: 'upcoming', name: '即将开始' },
      { id: 'ended', name: '已结束' }
    ],
    activeFilter: 'all',

    products: [],

    showCreateModal: false,
    createForm: {
      productId: '',
      productName: '',
      seckillPrice: '',
      originalPrice: '',
      stock: '',
      startTime: '',
      endTime: '',
      status: 'pending'
    },

    currentActivity: null,
    showDetailModal: false,
    lowStockWarning: false
  },

  onLoad() {
    this.loadActivities();
    this.loadProducts();
  },

  onShow() {
    this.loadActivities();
  },

  onPullDownRefresh() {
    this.loadActivities();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadActivities() {
    try {
      let activities = wx.getStorageSync('seckillActivities') || this.getMockActivities();
      activities = activities.map(a => {
        const warningStock = (a.stock - a.soldCount) < 10;
        const remainStock = a.stock - a.soldCount;
        return { ...a, warningStock, remainStock };
      });
      this.setData({ activities });
      this.applyFilters();
    } catch (e) {}
  },

  getMockActivities() {
    return [
      {
        id: 1,
        productId: 1,
        productName: '2024新款轻奢风家居服套装女式睡衣',
        productImage: '',
        originalPrice: 399.00,
        seckillPrice: 199.00,
        stock: 50,
        soldCount: 35,
        startTime: '2026-04-05 10:00:00',
        endTime: '2026-04-05 22:00:00',
        status: 'ongoing',
        orderCount: 15
      },
      {
        id: 2,
        productId: 2,
        productName: '简约现代抽绳束脚裤',
        productImage: '',
        originalPrice: 199.00,
        seckillPrice: 99.00,
        stock: 20,
        soldCount: 8,
        startTime: '2026-04-06 00:00:00',
        endTime: '2026-04-06 12:00:00',
        status: 'upcoming',
        orderCount: 0
      },
      {
        id: 3,
        productId: 3,
        productName: '新疆阿克苏冰糖心苹果5斤装',
        productImage: '',
        originalPrice: 68.00,
        seckillPrice: 38.00,
        stock: 5,
        soldCount: 45,
        startTime: '2026-04-01 00:00:00',
        endTime: '2026-04-01 23:59:59',
        status: 'ended',
        orderCount: 45
      }
    ];
  },

  loadProducts() {
    try {
      const products = wx.getStorageSync('merchantProducts') || [];
      this.setData({ products });
    } catch (e) {}
  },

  applyFilters() {
    let filtered = [...this.data.activities];
    const now = new Date();

    if (this.data.activeFilter === 'ongoing') {
      filtered = filtered.filter(a => a.status === 'ongoing');
    } else if (this.data.activeFilter === 'upcoming') {
      filtered = filtered.filter(a => a.status === 'upcoming');
    } else if (this.data.activeFilter === 'ended') {
      filtered = filtered.filter(a => a.status === 'ended');
    }

    this.setData({ filteredActivities: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  showCreateModal() {
    this.setData({
      showCreateModal: true,
      createForm: {
        productId: '',
        productName: '',
        seckillPrice: '',
        originalPrice: '',
        stock: '',
        startTime: '',
        endTime: '',
        status: 'pending'
      }
    });
  },

  closeCreateModal() {
    this.setData({ showCreateModal: false });
  },

  selectProduct(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.products.find(p => p.id === productId);
    if (product) {
      this.setData({
        'createForm.productId': product.id,
        'createForm.productName': product.name,
        'createForm.originalPrice': product.price.toString()
      });
    }
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`createForm.${field}`]: e.detail.value });
  },

  createActivity() {
    const { createForm } = this.data;

    if (!createForm.productId) {
      wx.showToast({ title: '请选择商品', icon: 'none' });
      return;
    }

    if (!createForm.seckillPrice || parseFloat(createForm.seckillPrice) <= 0) {
      wx.showToast({ title: '请设置秒杀价格', icon: 'none' });
      return;
    }

    if (!createForm.stock || parseInt(createForm.stock) <= 0) {
      wx.showToast({ title: '请设置秒杀库存', icon: 'none' });
      return;
    }

    const activity = {
      id: Date.now(),
      productId: createForm.productId,
      productName: createForm.productName,
      productImage: '',
      originalPrice: parseFloat(createForm.originalPrice) || 0,
      seckillPrice: parseFloat(createForm.seckillPrice),
      stock: parseInt(createForm.stock),
      soldCount: 0,
      startTime: createForm.startTime || this.formatTime(new Date()),
      endTime: createForm.endTime || this.getDefaultEndTime(12),
      status: 'upcoming',
      orderCount: 0,
      warningStock: false
    };

    try {
      const activities = [...this.data.activities, activity];
      wx.setStorageSync('seckillActivities', activities);
      this.setData({ activities, showCreateModal: false });
      this.applyFilters();
      wx.showToast({ title: '创建成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '创建失败', icon: 'none' });
    }
  },

  formatTime(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:00`;
  },

  getDefaultEndTime(hours) {
    const endDate = new Date();
    endDate.setHours(endDate.getHours() + hours);
    return this.formatTime(endDate);
  },

  showActivityDetail(e) {
    const activityId = e.currentTarget.dataset.id;
    const activity = this.data.activities.find(a => a.id === activityId);
    if (activity) {
      const remainStock = activity.stock - activity.soldCount;
      const warningStock = remainStock < 10;
      this.setData({ currentActivity: { ...activity, remainStock, warningStock }, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  toggleActivityStatus(e) {
    const activityId = e.currentTarget.dataset.id;
    const activities = [...this.data.activities];
    const index = activities.findIndex(a => a.id === activityId);
    if (index > -1) {
      const newStatus = activities[index].status === 'ongoing' ? 'ended' : 'ongoing';
      activities[index].status = newStatus;
      wx.setStorageSync('seckillActivities', activities);
      this.setData({ activities, showDetailModal: false });
      this.applyFilters();
      wx.showToast({ title: newStatus === 'ongoing' ? '活动已开启' : '活动已结束', icon: 'success' });
    }
  },

  deleteActivity(e) {
    const activityId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该秒杀活动吗？',
      success: (res) => {
        if (res.confirm) {
          const activities = this.data.activities.filter(a => a.id !== activityId);
          wx.setStorageSync('seckillActivities', activities);
          this.setData({ activities });
          this.applyFilters();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '秒杀活动管理',
      path: '/pages/merchant/marketing/seckill'
    };
  }
});