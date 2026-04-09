Page({
  data: {
    activities: [],
    filteredActivities: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'ongoing', name: '进行中' },
      { id: 'pending', name: '未开始' },
      { id: 'ended', name: '已结束' }
    ],
    activeFilter: 'all',

    currentActivity: null,
    showDetailModal: false,
    showOrderModal: false,
    activityOrders: [],

    showCreateModal: false,
    selectedProduct: null,
    products: [],

    createForm: {
      productId: '',
      productName: '',
      groupPrice: '',
      originalPrice: '',
      groupSize: 2,
      duration: 24,
      startTime: '',
      endTime: '',
      enableLeader: false,
      status: 'pending'
    }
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
      let activities = wx.getStorageSync('groupActivities') || this.getMockActivities();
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
        groupPrice: 299.00,
        groupSize: 3,
        duration: 24,
        startTime: '2026-04-01 00:00:00',
        endTime: '2026-04-30 23:59:59',
        status: 'ongoing',
        participantCount: 12,
        completedCount: 5,
        orderCount: 15,
        enableLeader: true,
        leaderCommission: 10
      },
      {
        id: 2,
        productId: 2,
        productName: '简约现代抽绳束脚裤',
        productImage: '',
        originalPrice: 199.00,
        groupPrice: 149.00,
        groupSize: 2,
        duration: 12,
        startTime: '2026-04-05 10:00:00',
        endTime: '2026-04-12 10:00:00',
        status: 'ongoing',
        participantCount: 8,
        completedCount: 3,
        orderCount: 6,
        enableLeader: false,
        leaderCommission: 0
      },
      {
        id: 3,
        productId: 3,
        productName: '新疆阿克苏冰糖心苹果5斤装',
        productImage: '',
        originalPrice: 68.00,
        groupPrice: 48.00,
        groupSize: 5,
        duration: 48,
        startTime: '2026-04-10 00:00:00',
        endTime: '2026-04-20 23:59:59',
        status: 'pending',
        participantCount: 0,
        completedCount: 0,
        orderCount: 0,
        enableLeader: true,
        leaderCommission: 5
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
      filtered = filtered.filter(a => {
        const start = new Date(a.startTime);
        const end = new Date(a.endTime);
        return now >= start && now <= end && a.status !== 'ended';
      });
    } else if (this.data.activeFilter === 'pending') {
      filtered = filtered.filter(a => new Date(a.startTime) > now);
    } else if (this.data.activeFilter === 'ended') {
      filtered = filtered.filter(a => new Date(a.endTime) < now || a.status === 'ended');
    }

    filtered = filtered.map(a => {
      const completionRate = a.participantCount > 0 ? Math.round(a.completedCount / a.participantCount * 100) : 0;
      return { ...a, completionRate };
    });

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
        groupPrice: '',
        originalPrice: '',
        groupSize: 2,
        duration: 24,
        startTime: '',
        endTime: '',
        enableLeader: false,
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
    let value = e.detail.value;
    if (field === 'groupSize' || field === 'duration') {
      value = parseInt(value) || 0;
    }
    this.setData({ [`createForm.${field}`]: value });
  },

  onLeaderChange(e) {
    this.setData({ 'createForm.enableLeader': e.detail.value });
  },

  createActivity() {
    const { createForm } = this.data;

    if (!createForm.productId) {
      wx.showToast({ title: '请选择商品', icon: 'none' });
      return;
    }

    if (!createForm.groupPrice || parseFloat(createForm.groupPrice) <= 0) {
      wx.showToast({ title: '请设置拼团价格', icon: 'none' });
      return;
    }

    if (createForm.groupSize < 2) {
      wx.showToast({ title: '拼团人数至少2人', icon: 'none' });
      return;
    }

    const activity = {
      id: Date.now(),
      productId: createForm.productId,
      productName: createForm.productName,
      productImage: '',
      originalPrice: parseFloat(createForm.originalPrice) || 0,
      groupPrice: parseFloat(createForm.groupPrice),
      groupSize: createForm.groupSize,
      duration: createForm.duration,
      startTime: createForm.startTime || this.formatTime(new Date()),
      endTime: createForm.endTime || this.getDefaultEndTime(createForm.duration),
      status: 'ongoing',
      participantCount: 0,
      completedCount: 0,
      orderCount: 0,
      enableLeader: createForm.enableLeader,
      leaderCommission: createForm.enableLeader ? Math.round(createForm.groupPrice * 0.05) : 0
    };

    try {
      const activities = [...this.data.activities, activity];
      wx.setStorageSync('groupActivities', activities);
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
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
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
      const completionRate = activity.participantCount > 0 ? Math.round(activity.completedCount / activity.participantCount * 100) : 0;
      this.setData({ currentActivity: { ...activity, completionRate }, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  showActivityOrders(e) {
    const activityId = e.currentTarget.dataset.id;
    const activity = this.data.activities.find(a => a.id === activityId);

    const orders = wx.getStorageSync('merchantOrders') || [];
    const activityOrders = orders.filter(o => o.isGroupOrder && o.products?.some(p => p.productId === activityId));

    this.setData({
      currentActivity: activity,
      activityOrders: activityOrders.slice(0, 10),
      showOrderModal: true
    });
  },

  closeOrderModal() {
    this.setData({ showOrderModal: false });
  },

  endActivity(e) {
    const activityId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认结束活动',
      content: '确定要结束该拼团活动吗？',
      success: (res) => {
        if (res.confirm) {
          const activities = [...this.data.activities];
          const index = activities.findIndex(a => a.id === activityId);
          if (index > -1) {
            activities[index].status = 'ended';
            wx.setStorageSync('groupActivities', activities);
            this.setData({ activities, showDetailModal: false });
            this.applyFilters();
            wx.showToast({ title: '活动已结束', icon: 'success' });
          }
        }
      }
    });
  },

  deleteActivity(e) {
    const activityId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该拼团活动吗？',
      success: (res) => {
        if (res.confirm) {
          const activities = this.data.activities.filter(a => a.id !== activityId);
          wx.setStorageSync('groupActivities', activities);
          this.setData({ activities });
          this.applyFilters();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  goToCreate() {
    wx.navigateTo({ url: '/pages/merchant/marketing/group/create' });
  },

  onShareAppMessage() {
    return {
      title: '拼团活动管理',
      path: '/pages/merchant/marketing/group'
    };
  }
});