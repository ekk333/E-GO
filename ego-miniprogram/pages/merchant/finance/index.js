Page({
  data: {
    balance: '0.00',
    pendingBalance: '0.00',
    settledBalance: '0.00',
    totalIncome: '0.00',
    platformFee: '0.00',
    commissionExpense: '0.00',

    recentTransactions: [],

    statData: {
      todayIncome: '0.00',
      todayOrders: 0,
      weekIncome: '0.00',
      monthIncome: '0.00'
    }
  },

  onLoad() {
    this.loadFinanceData();
  },

  onShow() {
    this.loadFinanceData();
  },

  onPullDownRefresh() {
    this.loadFinanceData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadFinanceData() {
    try {
      const financeData = wx.getStorageSync('merchantFinance') || this.getMockFinanceData();
      const orders = wx.getStorageSync('merchantOrders') || [];
      const afterSales = wx.getStorageSync('merchantAfterSales') || [];

      const completedOrders = orders.filter(o => o.status === 'completed');

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

      let todayIncome = 0;
      let weekIncome = 0;
      let monthIncome = 0;

      completedOrders.forEach(order => {
        const orderDate = new Date(order.createTime);
        orderDate.setHours(0, 0, 0, 0);

        if (orderDate >= today) {
          todayIncome += order.amount;
        }
        if (orderDate >= weekStart) {
          weekIncome += order.amount;
        }
        if (orderDate >= monthStart) {
          monthIncome += order.amount;
        }
      });

      const totalIncome = completedOrders.reduce((sum, o) => sum + o.amount, 0);
      const platformFee = totalIncome * 0.05;
      const commissionExpense = totalIncome * 0.02;

      this.setData({
        balance: (totalIncome - platformFee - commissionExpense - financeData.withdrawn).toFixed(2),
        pendingBalance: (completedOrders.filter(o => o.status === 'pending_pickup').reduce((sum, o) => sum + o.amount, 0) * 0.93).toFixed(2),
        settledBalance: financeData.withdrawn.toFixed(2),
        totalIncome: totalIncome.toFixed(2),
        platformFee: platformFee.toFixed(2),
        commissionExpense: commissionExpense.toFixed(2),
        recentTransactions: financeData.recentTransactions || [],
        statData: {
          todayIncome: todayIncome.toFixed(2),
          todayOrders: completedOrders.filter(o => new Date(o.createTime).toDateString() === new Date().toDateString()).length,
          weekIncome: weekIncome.toFixed(2),
          monthIncome: monthIncome.toFixed(2)
        }
      });
    } catch (e) {}
  },

  getMockFinanceData() {
    return {
      withdrawn: 5000.00,
      recentTransactions: [
        {
          id: 1,
          type: 'order',
          title: '订单收入',
          amount: 199.00,
          time: '2026-04-05 10:30:00',
          status: 'completed'
        },
        {
          id: 2,
          type: 'order',
          title: '订单收入',
          amount: 68.00,
          time: '2026-04-05 09:15:00',
          status: 'completed'
        },
        {
          id: 3,
          type: 'withdraw',
          title: '提现',
          amount: -500.00,
          time: '2026-04-04 15:00:00',
          status: 'completed'
        },
        {
          id: 4,
          type: 'order',
          title: '订单收入',
          amount: 328.00,
          time: '2026-04-04 12:00:00',
          status: 'completed'
        },
        {
          id: 5,
          type: 'commission',
          title: '团长佣金',
          amount: -16.40,
          time: '2026-04-03 18:00:00',
          status: 'completed'
        }
      ]
    };
  },

  goToWithdraw() {
    wx.navigateTo({ url: '/pages/merchant/finance/withdraw' });
  },

  goToFinanceDetail() {
    wx.navigateTo({ url: '/pages/merchant/finance/detail' });
  },

  goToFinanceReport() {
    wx.navigateTo({ url: '/pages/merchant/finance/report' });
  },

  onShareAppMessage() {
    return {
      title: '资金概况',
      path: '/pages/merchant/finance/index'
    };
  }
});