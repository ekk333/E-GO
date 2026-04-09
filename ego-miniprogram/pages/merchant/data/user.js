Page({
  data: {
    dateRange: 'month',

    overview: {
      totalUsers: 0,
      newUsers: 0,
      oldUsers: 0,
      newUserRate: 0
    },

    consumption: {
      avgFrequency: 0,
      avgAmount: 0,
      highValueUsers: 0,
      activeUsers: 0
    },

    userDistribution: {
      under25: 0,
      from25to35: 0,
      from35to45: 0,
      above45: 0
    },

    userPortrait: {
      frequentBuyers: 0,
      occasionalBuyers: 0,
      oneTimeBuyers: 0
    },

    topUsers: []
  },

  onLoad() {
    this.loadOverview();
    this.loadConsumption();
    this.loadDistribution();
    this.loadTopUsers();
  },

  onShow() {
    this.loadOverview();
  },

  onPullDownRefresh() {
    this.loadOverview();
    this.loadConsumption();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadOverview() {
    try {
      let overview = wx.getStorageSync('userOverview');
      if (!overview) {
        overview = this.getMockOverview();
      }
      this.setData({ overview });
    } catch (e) {}
  },

  getMockOverview() {
    return {
      totalUsers: 5680,
      newUsers: 1256,
      oldUsers: 4424,
      newUserRate: 22.1
    };
  },

  loadConsumption() {
    try {
      const consumption = {
        avgFrequency: 3.5,
        avgAmount: 286,
        highValueUsers: 856,
        activeUsers: 3245
      };
      this.setData({ consumption });
    } catch (e) {}
  },

  loadDistribution() {
    try {
      const userDistribution = {
        under25: 35,
        from25to35: 40,
        from35to45: 18,
        above45: 7
      };
      this.setData({ userDistribution });
    } catch (e) {}
  },

  loadTopUsers() {
    try {
      const topUsers = [
        { id: 1, name: '张*明', phone: '138****1234', orders: 28, amount: 8650, lastBuy: '2026-04-05' },
        { id: 2, name: '李*华', phone: '139****5678', orders: 22, amount: 6820, lastBuy: '2026-04-04' },
        { id: 3, name: '王*丽', phone: '137****9012', orders: 18, amount: 5280, lastBuy: '2026-04-03' },
        { id: 4, name: '赵*强', phone: '136****7890', orders: 15, amount: 4200, lastBuy: '2026-04-02' },
        { id: 5, name: '钱*敏', phone: '135****2345', orders: 12, amount: 3580, lastBuy: '2026-04-01' }
      ];
      this.setData({ topUsers });
    } catch (e) {}
  },

  switchDateRange(e) {
    const range = e.currentTarget.dataset.range;
    this.setData({ dateRange: range });
  },

  goToDashboard() {
    wx.navigateBack();
  },

  goToProductAnalysis() {
    wx.navigateTo({ url: '/pages/merchant/data/product' });
  },

  onShareAppMessage() {
    return {
      title: '用户数据分析',
      path: '/pages/merchant/data/user'
    };
  }
});