Page({
  data: {
    storeId: null,
    currentProductId: 1,
    isLoading: false,
    page: 1,
    pageSize: 10,
    hasMore: true,

    store: {
      id: 1,
      name: '易购社区小店官方门店',
      phone: '400-888-8888',
      address: '深圳市南山区科技园路100号',
      openTime: '9:00',
      closeTime: '21:00',
      rating: 4.8,
      services: [
        { icon: '🏃', name: '到店自提' },
        { icon: '🚚', name: '门店配送' },
        { icon: '👁️', name: '现场验货' },
        { icon: '🔧', name: '售后自提' }
      ],
      reviews: [
        {
          id: 1,
          userName: '张***',
          rating: 5,
          content: '到店自提很方便，门店环境很好，工作人员态度热情，核销速度快，推荐！',
          createTime: '2026-04-01'
        },
        {
          id: 2,
          userName: '李***',
          rating: 5,
          content: '立即购买后到店自提，整个流程很顺畅，商品质量也很好，会再来！',
          createTime: '2026-03-28'
        }
      ]
    },

    activities: [
      {
        id: 1,
        title: '新人专享优惠券',
        description: '新用户首次下单满100元减20元',
        startTime: '2026-04-01',
        endTime: '2026-04-30',
        status: 'ongoing',
        statusText: '进行中',
        statusClass: 'ongoing',
        canClaim: true,
        isClaimed: false
      },
      {
        id: 2,
        title: '周末限时抢购',
        description: '每周六日部分商品5折起',
        startTime: '2026-04-05',
        endTime: '2026-04-06',
        status: 'ongoing',
        statusText: '进行中',
        statusClass: 'ongoing',
        canClaim: false,
        isClaimed: true
      },
      {
        id: 3,
        title: '会员日活动',
        description: '每月15日会员专享双倍积分',
        startTime: '2026-05-15',
        endTime: '2026-05-15',
        status: 'upcoming',
        statusText: '未开始',
        statusClass: 'upcoming',
        canClaim: false,
        isClaimed: false
      }
    ],

    groupProducts: [],
    products: [],
    allProducts: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ storeId: options.id });
    }
    if (options.productId) {
      this.setData({ currentProductId: options.productId });
    }
    this.loadInitialData();
    this.loadProducts();
  },

  onShow() {
    this.refreshActivities();
  },

  onPullDownRefresh() {
    this.refreshData();
    wx.stopPullDownRefresh();
  },

  loadInitialData() {
    const app = getApp();
    const homepageProducts = app.globalData.homepageProducts || [];

    const groupProducts = homepageProducts
      .filter(p => p.groupPrice && p.groupPrice < p.originalPrice)
      .slice(0, 3)
      .map(p => ({
        id: p.id,
        name: p.name,
        groupPrice: p.groupPrice,
        originalPrice: p.originalPrice,
        color: p.color || '#E36C09',
        people: p.groupPeople || 5
      }));

    this.setData({ groupProducts });
  },

  loadProducts() {
    if (this.data.isLoading) return;

    this.setData({ isLoading: true });

    const app = getApp();
    let allProducts = app.globalData.homepageProducts || [];

    if (allProducts.length === 0) {
      allProducts = this.getMockProducts();
    }

    const start = (this.data.page - 1) * this.data.pageSize;
    const end = start + this.data.pageSize;
    const products = allProducts.slice(start, end);

    this.setData({
      allProducts: allProducts,
      products: this.data.page === 1 ? products : [...this.data.products, ...products],
      hasMore: end < allProducts.length,
      isLoading: false
    });
  },

  getMockProducts() {
    return [
      { id: 1, name: '2024新款轻奢风家居服套装', price: '199.00', originalPrice: '299.00', color: '#FFB6C1', isNew: true, isHot: false },
      { id: 2, name: '简约现代抽绳束脚裤', price: '89.00', originalPrice: '129.00', color: '#87CEEB', isNew: false, isHot: true },
      { id: 3, name: '轻便折叠双肩背包', price: '129.00', originalPrice: '199.00', color: '#98FB98', isNew: true, isHot: true },
      { id: 4, name: '精品居家拖鞋', price: '49.00', originalPrice: '69.00', color: '#DDA0DD', isNew: false, isHot: false },
      { id: 5, name: '时尚休闲运动鞋', price: '259.00', originalPrice: '399.00', color: '#F0E68C', isNew: false, isHot: true },
      { id: 6, name: '韩版宽松印花T恤', price: '69.00', originalPrice: '99.00', color: '#ADD8E6', isNew: true, isHot: false },
      { id: 7, name: '高腰弹力牛仔裤', price: '139.00', originalPrice: '199.00', color: '#B0C4DE', isNew: false, isHot: true },
      { id: 8, name: '复古文艺帆布包', price: '79.00', originalPrice: '109.00', color: '#DEB887', isNew: true, isHot: false }
    ];
  },

  refreshProducts() {
    this.setData({ page: 1, isLoading: true });
    this.loadProducts();
    wx.showToast({ title: '刷新成功', icon: 'success' });
  },

  loadMoreProducts() {
    if (!this.data.hasMore || this.data.isLoading) return;

    this.setData({ page: this.data.page + 1 });
    this.loadProducts();
  },

  refreshData() {
    this.setData({ page: 1 });
    this.refreshActivities();
    this.loadInitialData();
    this.loadProducts();
  },

  refreshActivities() {
    const app = getApp();
    if (app.globalData.merchantActivities) {
      const activities = app.globalData.merchantActivities.map(activity => {
        const now = new Date();
        const start = new Date(activity.startTime);
        const end = new Date(activity.endTime);

        let statusClass = 'ongoing';
        let statusText = '进行中';

        if (now < start) {
          statusClass = 'upcoming';
          statusText = '未开始';
        } else if (now > end) {
          statusClass = 'ended';
          statusText = '已结束';
        }

        return {
          ...activity,
          statusClass,
          statusText,
          canClaim: statusClass === 'ongoing' && !activity.isClaimed,
          isClaimed: activity.isClaimed || false
        };
      });

      this.setData({ activities });
    }
  },

  claimActivity(e) {
    const { id } = e.currentTarget.dataset;
    const activities = this.data.activities.map(a => {
      if (a.id === id && a.canClaim) {
        return { ...a, canClaim: false, isClaimed: true };
      }
      return a;
    });

    this.setData({ activities });
    wx.showToast({ title: '领取成功', icon: 'success' });
  },

  viewActivity(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '活动详情',
      content: '活动ID: ' + id,
      showCancel: false
    });
  },

  viewAllActivities() {
    wx.showToast({ title: '查看全部活动', icon: 'none' });
  },

  viewAllGroups() {
    wx.navigateTo({ url: '/pages/group-buying/index' });
  },

  viewGroupProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/product/detail?id=${id}&type=group` });
  },

  callStore() {
    wx.makePhoneCall({
      phoneNumber: this.data.store.phone
    });
  },

  openMap() {
    wx.openLocation({
      latitude: 22.543,
      longitude: 114.057,
      name: this.data.store.name,
      address: this.data.store.address,
      scale: 18
    });
  },

  viewProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    });
  },

  joinGroup(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}&type=group`
    });
  },

  contactService() {
    wx.navigateTo({
      url: '/pages/service/chat'
    });
  },

  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});
