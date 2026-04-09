Page({
  data: {
    commission: {
      available: '888.00',
      pending: '200.00',
      total: '2088.00',
      withdrawn: '1000.00'
    },
    commissionList: [
      { id: 1, orderNo: 'EG20260405001', productName: '2024新款轻奢风家居服套装', amount: '199.00', commission: '39.80', status: '已到账', time: '2026-04-05 10:30' },
      { id: 2, orderNo: 'EG20260405002', productName: '简约现代抽绳束脚裤', amount: '89.00', commission: '17.80', status: '已到账', time: '2026-04-04 15:20' },
      { id: 3, orderNo: 'EG20260404001', productName: '轻便折叠双肩背包', amount: '129.00', commission: '32.25', status: '待到账', time: '2026-04-04 09:15' },
      { id: 4, orderNo: 'EG20260403001', productName: '精品居家拖鞋', amount: '49.00', commission: '14.70', status: '已到账', time: '2026-04-03 18:45' },
      { id: 5, orderNo: 'EG20260403002', productName: '精品女士手提包', amount: '199.00', commission: '49.75', status: '已到账', time: '2026-04-03 12:00' },
      { id: 6, orderNo: 'EG20260402001', productName: '轻便折叠双肩背包', amount: '129.00', commission: '32.25', status: '已到账', time: '2026-04-02 20:30' }
    ],
    withdrawHistory: [
      { id: 1, amount: '500.00', status: '已到账', time: '2026-04-01 10:00', method: '微信零钱' },
      { id: 2, amount: '500.00', status: '已到账', time: '2026-03-25 14:30', method: '微信零钱' }
    ],
    currentTab: 'detail',
    showWithdrawModal: false,
    withdrawAmount: ''
  },

  onLoad() {
    this.loadCommissionData();
  },

  loadCommissionData() {
    const commission = wx.getStorageSync('commission');
    if (commission) {
      this.setData({ commission });
    }
    const commissionList = wx.getStorageSync('commissionList');
    if (commissionList) {
      this.setData({ commissionList });
    }
  },

  switchTab(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ currentTab: tab });
  },

  goToWithdraw() {
    wx.navigateTo({ url: '/pages/leader/commission/withdraw' });
  },

  viewOrderDetail(e) {
    const { orderno } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/order/detail?orderNo=' + orderno });
  }
});