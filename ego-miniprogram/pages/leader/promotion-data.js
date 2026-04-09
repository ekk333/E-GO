Page({
  data: {
    currentFilter: 'day',
    filters: [
      { id: 'day', name: '今日' },
      { id: 'week', name: '本周' },
      { id: 'month', name: '本月' }
    ],
    summary: {
      totalShares: 1280,
      clickCount: 456,
      orderCount: 156,
      orderRate: '34.21',
      totalAmount: '25800.00',
      totalCommission: '5160.00'
    },
    chartData: {
      shares: [12, 45, 32, 78, 56, 89, 120],
      clicks: [5, 20, 15, 35, 28, 45, 68],
      orders: [2, 8, 5, 12, 9, 15, 22]
    },
    chartLabels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    dailyStats: [
      { date: '2026-04-05', shares: 120, clicks: 68, orders: 22, amount: '3650.00' },
      { date: '2026-04-04', shares: 89, clicks: 45, orders: 15, amount: '2890.00' },
      { date: '2026-04-03', shares: 56, clicks: 28, orders: 9, amount: '1560.00' },
      { date: '2026-04-02', shares: 78, clicks: 35, orders: 12, amount: '2100.00' },
      { date: '2026-04-01', shares: 32, clicks: 15, orders: 5, amount: '890.00' },
      { date: '2026-03-31', shares: 45, clicks: 20, orders: 8, amount: '1350.00' },
      { date: '2026-03-30', shares: 12, clicks: 5, orders: 2, amount: '320.00' }
    ],
    maxShareValue: 120,
    halfMaxShareValue: 60
  },

  onLoad() {
    this.loadPromotionData();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  loadPromotionData() {
    const data = wx.getStorageSync('promotionData');
    if (data) {
      this.setData(data);
    }
    const maxShareValue = Math.max(...this.data.chartData.shares);
    const halfMaxShareValue = Math.round(maxShareValue * 0.5);
    this.setData({ maxShareValue, halfMaxShareValue });
  },

  switchFilter(e) {
    const { filterid } = e.currentTarget.dataset;
    this.setData({ currentFilter: filterid });
    this.loadFilteredData(filterid);
  },

  loadFilteredData(filter) {
    let summary;
    switch (filter) {
      case 'day':
        summary = {
          totalShares: 1280,
          clickCount: 456,
          orderCount: 156,
          orderRate: '34.21',
          totalAmount: '25800.00',
          totalCommission: '5160.00'
        };
        break;
      case 'week':
        summary = {
          totalShares: 4520,
          clickCount: 1580,
          orderCount: 520,
          orderRate: '32.91',
          totalAmount: '89600.00',
          totalCommission: '17920.00'
        };
        break;
      case 'month':
        summary = {
          totalShares: 18650,
          clickCount: 6520,
          orderCount: 2150,
          orderRate: '32.97',
          totalAmount: '368500.00',
          totalCommission: '73700.00'
        };
        break;
    }
    this.setData({ summary });
  },

  viewShareDetail(e) {
    const { date } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/share/detail?date=' + date });
  }
});