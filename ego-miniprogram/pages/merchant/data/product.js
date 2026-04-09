Page({
  data: {
    dateRange: 'week',
    activeTab: 'ranking',

    tabs: [
      { id: 'ranking', name: '销量排行' },
      { id: 'hot', name: '热销商品' },
      { id: 'slow', name: '滞销商品' },
      { id: 'promotion', name: '推广商品' }
    ],

    overview: {
      totalSales: 0,
      totalViews: 0,
      addCartRate: 0,
      avgPrice: 0
    },

    rankingList: [],
    hotList: [],
    slowList: [],
    promotionList: []
  },

  onLoad() {
    this.loadOverview();
    this.loadRanking();
    this.loadHot();
    this.loadSlow();
    this.loadPromotion();
  },

  onShow() {
    this.loadOverview();
  },

  onPullDownRefresh() {
    this.loadOverview();
    this.loadRanking();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadOverview() {
    try {
      let overview = wx.getStorageSync('productOverview');
      if (!overview) {
        overview = this.getMockOverview();
      }
      this.setData({ overview });
    } catch (e) {}
  },

  getMockOverview() {
    return {
      totalSales: 1256,
      totalViews: 8560,
      addCartRate: 15.8,
      avgPrice: 128
    };
  },

  loadRanking() {
    try {
      let list = wx.getStorageSync('productRanking');
      if (!list || list.length === 0) {
        list = this.getMockRanking();
      }
      this.setData({ rankingList: list });
    } catch (e) {}
  },

  getMockRanking() {
    return [
      { id: 1, name: '2024新款轻奢风家居服套装', sales: 256, views: 1856, price: 199, rank: 1 },
      { id: 2, name: '简约现代抽绳束脚裤', sales: 198, views: 1560, price: 89, rank: 2 },
      { id: 3, name: '新疆阿克苏冰糖心苹果5斤装', sales: 176, views: 1280, price: 68, rank: 3 },
      { id: 4, name: '轻便折叠双肩背包', sales: 145, views: 980, price: 128, rank: 4 },
      { id: 5, name: '轻奢风睡衣套装', sales: 132, views: 890, price: 168, rank: 5 }
    ];
  },

  loadHot() {
    const list = this.getMockRanking().slice(0, 3).map(item => ({
      ...item,
      growth: Math.floor(Math.random() * 50) + 10
    }));
    this.setData({ hotList: list });
  },

  loadSlow() {
    const list = [
      { id: 6, name: '复古文艺绣花连衣裙', sales: 12, views: 320, price: 268, rank: 6 },
      { id: 7, name: '高端商务男士皮带', sales: 8, views: 180, price: 198, rank: 7 },
      { id: 8, name: '创意卡通儿童水杯', sales: 5, views: 120, price: 58, rank: 8 }
    ];
    this.setData({ slowList: list });
  },

  loadPromotion() {
    const list = this.getMockRanking().slice(0, 2).map(item => ({
      ...item,
      promotionType: '团长推广',
      promotionOrders: Math.floor(item.sales * 0.3)
    }));
    this.setData({ promotionList: list });
  },

  switchTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({ activeTab: tabId });
  },

  switchDateRange(e) {
    const range = e.currentTarget.dataset.range;
    this.setData({ dateRange: range });
    this.loadRanking();
  },

  goToDashboard() {
    wx.navigateBack();
  },

  goToUserAnalysis() {
    wx.navigateTo({ url: '/pages/merchant/data/user' });
  },

  onShareAppMessage() {
    return {
      title: '商品数据分析',
      path: '/pages/merchant/data/product'
    };
  }
});