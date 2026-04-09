Page({
  data: {
    typeTabs: [
      { id: 'all', name: '全部' },
      { id: 'income', name: '收入' },
      { id: 'withdraw', name: '提现' },
      { id: 'expense', name: '支出' }
    ],
    activeType: 'all',

    dateRangeTabs: [
      { id: 'today', name: '今天' },
      { id: 'week', name: '本周' },
      { id: 'month', name: '本月' },
      { id: 'all', name: '全部' }
    ],
    activeDateRange: 'month',

    transactions: [],
    filteredTransactions: [],

    statData: {
      totalIncome: '0.00',
      totalExpense: '0.00',
      netProfit: '0.00'
    }
  },

  onLoad() {
    this.loadTransactions();
  },

  onShow() {
    this.loadTransactions();
  },

  onPullDownRefresh() {
    this.loadTransactions();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadTransactions() {
    try {
      const orders = wx.getStorageSync('merchantOrders') || [];
      const financeData = wx.getStorageSync('merchantFinance') || {};
      const withdrawRecords = financeData.withdrawRecords || [];

      const transactions = [];

      orders.forEach(order => {
        if (order.status === 'completed') {
          const platformFee = order.amount * 0.05;
          const commission = order.amount * 0.02;

          transactions.push({
            id: 'order_' + order.id,
            type: 'income',
            subtype: 'order',
            title: '订单收入',
            orderNo: order.orderNo,
            amount: order.amount,
            fee: platformFee,
            commission: commission,
            actualAmount: order.amount - platformFee - commission,
            time: order.createTime,
            status: 'completed'
          });
        }
      });

      withdrawRecords.forEach(record => {
        transactions.push({
          id: 'withdraw_' + record.id,
          type: 'withdraw',
          subtype: 'withdraw',
          title: '提现',
          amount: -record.amount,
          fee: record.fee,
          actualAmount: record.actualAmount,
          time: record.createTime,
          status: record.status
        });
      });

      transactions.sort((a, b) => new Date(b.time) - new Date(a.time));

      this.setData({ transactions });
      this.applyFilters();
      this.calculateStats();
    } catch (e) {}
  },

  applyFilters() {
    let filtered = [...this.data.transactions];

    if (this.data.activeType === 'income') {
      filtered = filtered.filter(t => t.type === 'income');
    } else if (this.data.activeType === 'withdraw') {
      filtered = filtered.filter(t => t.type === 'withdraw');
    } else if (this.data.activeType === 'expense') {
      filtered = filtered.filter(t => t.type === 'expense');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (this.data.activeDateRange === 'today') {
      filtered = filtered.filter(t => {
        const transDate = new Date(t.time);
        transDate.setHours(0, 0, 0, 0);
        return transDate.getTime() === today.getTime();
      });
    } else if (this.data.activeDateRange === 'week') {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());

      filtered = filtered.filter(t => {
        const transDate = new Date(t.time);
        transDate.setHours(0, 0, 0, 0);
        return transDate >= weekStart;
      });
    } else if (this.data.activeDateRange === 'month') {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

      filtered = filtered.filter(t => {
        const transDate = new Date(t.time);
        transDate.setHours(0, 0, 0, 0);
        return transDate >= monthStart;
      });
    }

    this.setData({ filteredTransactions: filtered });
  },

  calculateStats() {
    const filtered = this.data.filteredTransactions;

    let totalIncome = 0;
    let totalExpense = 0;

    filtered.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else if (t.type === 'withdraw') {
        totalExpense += Math.abs(t.amount);
      }
    });

    this.setData({
      statData: {
        totalIncome: totalIncome.toFixed(2),
        totalExpense: totalExpense.toFixed(2),
        netProfit: (totalIncome - totalExpense).toFixed(2)
      }
    });
  },

  switchType(e) {
    const typeId = e.currentTarget.dataset.id;
    this.setData({ activeType: typeId });
    this.applyFilters();
    this.calculateStats();
  },

  switchDateRange(e) {
    const rangeId = e.currentTarget.dataset.id;
    this.setData({ activeDateRange: rangeId });
    this.applyFilters();
    this.calculateStats();
  },

  goToOrderDetail(e) {
    const orderNo = e.currentTarget.dataset.orderno;
    if (orderNo) {
      const orders = wx.getStorageSync('merchantOrders') || [];
      const order = orders.find(o => o.orderNo === orderNo);
      if (order) {
        wx.navigateTo({ url: '/pages/merchant/order/detail?id=' + order.id });
      }
    }
  },

  exportData() {
    const transactions = this.data.filteredTransactions;
    if (transactions.length === 0) {
      wx.showToast({ title: '暂无数据可导出', icon: 'none' });
      return;
    }

    let csvContent = '时间,类型,摘要,金额,手续费,实际金额\n';
    transactions.forEach(t => {
      const typeText = t.type === 'income' ? '收入' : '提现';
      csvContent += `${t.time},${typeText},${t.title},${t.amount},${t.fee || '-'},${t.actualAmount || '-'}\n`;
    });

    try {
      wx.setStorageSync('exportFinanceDetail', csvContent);
      wx.showToast({ title: '导出成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '导出失败', icon: 'none' });
    }
  },

  onShareAppMessage() {
    return {
      title: '财务明细',
      path: '/pages/merchant/finance/detail'
    };
  }
});