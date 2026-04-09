Page({
  data: {
    dateRange: 'week',

    overview: {
      todayOrders: 0,
      todayAmount: 0,
      todayCustomers: 0,
      avgOrderValue: 0,
      todayVisits: 0,
      conversionRate: 0,
      groupBuyOrders: 0
    },

    trendData: {
      dates: [],
      orders: [],
      amounts: [],
      visitors: []
    },

    comparison: {
      orderChange: 0,
      amountChange: 0,
      customerChange: 0,
      visitChange: 0
    }
  },

  onLoad() {
    this.loadOverview();
    this.loadTrendData();
    this.loadComparison();
  },

  onShow() {
    this.loadOverview();
    this.loadTrendData();
    this.loadComparison();
  },

  onPullDownRefresh() {
    this.loadOverview();
    this.loadTrendData();
    this.loadComparison();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadOverview() {
    try {
      let overview = wx.getStorageSync('dashboardOverview');
      if (!overview) {
        overview = this.getMockOverview();
      }
      this.setData({ overview });
    } catch (e) {}
  },

  getMockOverview() {
    return {
      todayOrders: 156,
      todayAmount: 28560,
      todayCustomers: 98,
      avgOrderValue: 183,
      todayVisits: 1256,
      conversionRate: 12.4,
      groupBuyOrders: 45
    };
  },

  loadTrendData() {
    try {
      let trend = wx.getStorageSync('dashboardTrend');
      if (!trend || trend.dates.length === 0) {
        trend = this.getMockTrendData();
      }
      this.setData({ trendData: trend });
    } catch (e) {}
  },

  getMockTrendData() {
    const dates = [];
    const orders = [];
    const amounts = [];
    const visitors = [];

    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 86400000);
      const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
      dates.push(dateStr);
      orders.push(Math.floor(Math.random() * 100) + 100);
      amounts.push(Math.floor(Math.random() * 20000) + 15000);
      visitors.push(Math.floor(Math.random() * 500) + 800);
    }

    return { dates, orders, amounts, visitors };
  },

  loadComparison() {
    try {
      const overview = this.data.overview;
      const comparison = {
        orderChange: Math.floor(Math.random() * 30) - 10,
        amountChange: Math.floor(Math.random() * 25) - 5,
        customerChange: Math.floor(Math.random() * 20) - 5,
        visitChange: Math.floor(Math.random() * 40) - 15
      };
      this.setData({ comparison });
    } catch (e) {}
  },

  switchDateRange(e) {
    const range = e.currentTarget.dataset.range;
    this.setData({ dateRange: range });
    this.loadTrendData();
  },

  goToProductAnalysis() {
    wx.navigateTo({ url: '/pages/merchant/data/product' });
  },

  goToUserAnalysis() {
    wx.navigateTo({ url: '/pages/merchant/data/user' });
  },

  formatAmount(amount) {
    if (amount >= 10000) {
      return (amount / 10000).toFixed(1) + '万';
    }
    return amount.toString();
  },

  onShareAppMessage() {
    return {
      title: '经营数据看板',
      path: '/pages/merchant/data/dashboard'
    };
  }
});