Page({
  data: {
    storeId: null,
    isFavorite: false,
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
      images: [
        'https://img.youshengfff.com/store1.jpg',
        'https://img.youshengfff.com/store2.jpg',
        'https://img.youshengfff.com/store3.jpg'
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

    groupProducts: [
      { id: 5, name: '精品女士手提包', price: '299.00', groupPrice: '199.00', color: '#FFB6C1', people: 3 },
      { id: 6, name: '时尚运动休闲鞋', price: '399.00', groupPrice: '259.00', color: '#87CEEB', people: 5 },
      { id: 7, name: '智能手表多功能版', price: '599.00', groupPrice: '399.00', color: '#98FB98', people: 5 }
    ],

    products: [],
    allProducts: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ storeId: options.id });
    }
    this.checkFavorite();
    this.loadInitialData();
  },

  onShow() {
    this.refreshActivities();
  },

  onPullDownRefresh() {
    this.refreshData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  checkFavorite() {
    try {
      const favorites = wx.getStorageSync('storeFavorites') || [];
      const isFav = favorites.some(s => s.id === this.data.store.id);
      this.setData({ isFavorite: isFav });
    } catch (e) {}
  },

  toggleFavorite() {
    const isFavorite = !this.data.isFavorite;
    this.setData({ isFavorite });

    try {
      let favorites = wx.getStorageSync('storeFavorites') || [];
      if (isFavorite) {
        favorites.push({
          id: this.data.store.id,
          name: this.data.store.name,
          addTime: new Date().toISOString()
        });
      } else {
        favorites = favorites.filter(s => s.id !== this.data.store.id);
      }
      wx.setStorageSync('storeFavorites', favorites);
      wx.showToast({
        title: isFavorite ? '已收藏门店' : '取消收藏',
        icon: 'success'
      });
    } catch (e) {}
  },

  loadInitialData() {
    this.setData({ isLoading: true });

    const app = getApp();
    let allProducts = app.globalData.homepageProducts || [];

    if (allProducts.length === 0) {
      allProducts = this.getMockProducts();
    }

    const products = allProducts.slice(0, this.data.pageSize);

    this.setData({
      allProducts: allProducts,
      products: products,
      hasMore: allProducts.length > this.data.pageSize,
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
      { id: 8, name: '复古文艺帆布包', price: '79.00', originalPrice: '109.00', color: '#DEB887', isNew: true, isHot: false },
      { id: 9, name: '百搭简约小白鞋', price: '159.00', originalPrice: '229.00', color: '#F5F5DC', isNew: false, isHot: true },
      { id: 10, name: '柔软纯棉家居袜', price: '29.00', originalPrice: '49.00', color: '#FFE4E1', isNew: true, isHot: false },
      { id: 11, name: '潮流时尚帽子', price: '79.00', originalPrice: '119.00', color: '#E6E6FA', isNew: false, isHot: true },
      { id: 12, name: '便携保温水杯', price: '59.00', originalPrice: '89.00', color: '#B8860B', isNew: true, isHot: false }
    ];
  },

  refreshProducts() {
    this.setData({ page: 1, isLoading: true });
    this.loadInitialData();
    wx.showToast({ title: '刷新成功', icon: 'success' });
  },

  loadMoreProducts() {
    if (!this.data.hasMore || this.data.isLoading) return;

    const nextPage = this.data.page + 1;
    const start = (nextPage - 1) * this.data.pageSize;
    const end = start + this.data.pageSize;
    const newProducts = this.data.allProducts.slice(start, end);

    if (newProducts.length > 0) {
      this.setData({
        products: [...this.data.products, ...newProducts],
        page: nextPage,
        hasMore: end < this.data.allProducts.length
      });
    } else {
      this.setData({ hasMore: false });
    }
  },

  refreshData() {
    this.setData({ page: 1 });
    this.refreshActivities();
    this.loadInitialData();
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

  viewActivityDetail(e) {
    const { id } = e.currentTarget.dataset;
    const activity = this.data.activities.find(a => a.id === id);
    if (activity) {
      wx.showModal({
        title: activity.title,
        content: `${activity.description}\n\n活动时间：${activity.startTime} - ${activity.endTime}\n状态：${activity.statusText}`,
        showCancel: false
      });
    }
  },

  viewAllActivities() {
    wx.showToast({ title: '查看全部活动', icon: 'none' });
  },

  viewAllGroups() {
    wx.navigateTo({ url: '/pages/group-buying/index' });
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
