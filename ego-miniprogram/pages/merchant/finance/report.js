Page({
  data: {
    periodTabs: [
      { id: 'day', name: '日报' },
      { id: 'week', name: '周报' },
      { id: 'month', name: '月报' }
    ],
    activePeriod: 'day',

    currentReport: null,
    reportData: [],

    chartData: {
      labels: [],
      incomeData: [],
      expenseData: [],
      barHeights: [],
      expenseBarHeights: []
    },

    summaryData: {
      totalIncome: '0.00',
      totalExpense: '0.00',
      totalProfit: '0.00',
      orderCount: 0,
      avgOrderValue: '0.00'
    }
  },

  onLoad() {
    this.loadReport();
  },

  onShow() {
    this.loadReport();
  },

  onPullDownRefresh() {
    this.loadReport();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadReport() {
    const { activePeriod } = this.data;
    const orders = wx.getStorageSync('merchantOrders') || [];
    const financeData = wx.getStorageSync('merchantFinance') || {};
    const withdrawRecords = financeData.withdrawRecords || [];

    let reportData = [];
    let chartLabels = [];
    let incomeData = [];
    let expenseData = [];

    const today = new Date();

    if (activePeriod === 'day') {
      const hours = [];
      for (let i = 0; i < 24; i++) {
        hours.push({
          label: i + '时',
          income: 0,
          expense: 0,
          orders: 0
        });
      }

      orders.filter(o => o.status === 'completed').forEach(order => {
        const orderDate = new Date(order.createTime);
        if (orderDate.toDateString() === today.toDateString()) {
          const hour = orderDate.getHours();
          hours[hour].income += order.amount;
          hours[hour].orders += 1;
        }
      });

      withdrawRecords.forEach(record => {
        const recordDate = new Date(record.createTime);
        if (record.status === 'completed' && recordDate.toDateString() === today.toDateString()) {
          const hour = recordDate.getHours();
          hours[hour].expense += record.amount;
        }
      });

      reportData = hours.filter(h => h.income > 0 || h.expense > 0);
      chartLabels = reportData.map(h => h.label);
      incomeData = reportData.map(h => h.income);
      expenseData = reportData.map(h => h.expense);

    } else if (activePeriod === 'week') {
      const days = [];
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());

      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        days.push({
          label: (date.getMonth() + 1) + '/' + date.getDate(),
          date: date,
          income: 0,
          expense: 0,
          orders: 0
        });
      }

      orders.filter(o => o.status === 'completed').forEach(order => {
        const orderDate = new Date(order.createTime);
        const dayIndex = days.findIndex(d => d.date.toDateString() === orderDate.toDateString());
        if (dayIndex > -1) {
          days[dayIndex].income += order.amount;
          days[dayIndex].orders += 1;
        }
      });

      withdrawRecords.forEach(record => {
        if (record.status === 'completed') {
          const recordDate = new Date(record.createTime);
          const dayIndex = days.findIndex(d => d.date.toDateString() === recordDate.toDateString());
          if (dayIndex > -1) {
            days[dayIndex].expense += record.amount;
          }
        }
      });

      reportData = days;
      chartLabels = reportData.map(d => d.label);
      incomeData = reportData.map(d => d.income);
      expenseData = reportData.map(d => d.expense);

    } else if (activePeriod === 'month') {
      const days = [];
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
        days.push({
          label: d.getDate() + '日',
          date: new Date(d),
          income: 0,
          expense: 0,
          orders: 0
        });
      }

      orders.filter(o => o.status === 'completed').forEach(order => {
        const orderDate = new Date(order.createTime);
        const dayIndex = days.findIndex(d => d.date.toDateString() === orderDate.toDateString());
        if (dayIndex > -1) {
          days[dayIndex].income += order.amount;
          days[dayIndex].orders += 1;
        }
      });

      withdrawRecords.forEach(record => {
        if (record.status === 'completed') {
          const recordDate = new Date(record.createTime);
          const dayIndex = days.findIndex(d => d.date.toDateString() === recordDate.toDateString());
          if (dayIndex > -1) {
            days[dayIndex].expense += record.amount;
          }
        }
      });

      reportData = days;
      chartLabels = reportData.map(d => d.label);
      incomeData = reportData.map(d => d.income);
      expenseData = reportData.map(d => d.expense);
    }

    const maxIncome = Math.max(...incomeData, 1);
    const maxExpense = Math.max(...expenseData, 1);
    const barHeights = incomeData.map(v => Math.max(10, Math.round((v / maxIncome) * 100)));
    const expenseBarHeights = expenseData.map(v => Math.max(10, Math.round((v / maxIncome) * 100)));

    let totalIncome = 0;
    let totalExpense = 0;
    let totalOrders = 0;

    reportData.forEach(d => {
      totalIncome += d.income;
      totalExpense += d.expense;
      totalOrders += d.orders;
    });

    this.setData({
      reportData,
      chartData: {
        labels: chartLabels,
        incomeData,
        expenseData,
        barHeights,
        expenseBarHeights
      },
      summaryData: {
        totalIncome: totalIncome.toFixed(2),
        totalExpense: totalExpense.toFixed(2),
        totalProfit: (totalIncome - totalExpense).toFixed(2),
        orderCount: totalOrders,
        avgOrderValue: totalOrders > 0 ? (totalIncome / totalOrders).toFixed(2) : '0.00'
      }
    });
  },

  switchPeriod(e) {
    const periodId = e.currentTarget.dataset.id;
    this.setData({ activePeriod: periodId });
    this.loadReport();
  },

  exportReport() {
    const { reportData, summaryData, activePeriod } = this.data;
    if (reportData.length === 0) {
      wx.showToast({ title: '暂无数据可导出', icon: 'none' });
      return;
    }

    const periodName = activePeriod === 'day' ? '日报' : activePeriod === 'week' ? '周报' : '月报';

    let csvContent = `财务${periodName}\n`;
    csvContent += `时间,收入,支出,订单数\n`;

    reportData.forEach(d => {
      csvContent += `${d.label},${d.income},${d.expense},${d.orders}\n`;
    });

    csvContent += `\n汇总\n`;
    csvContent += `总收入,总支出,净利润,订单数,平均客单价\n`;
    csvContent += `${summaryData.totalIncome},${summaryData.totalExpense},${summaryData.totalProfit},${summaryData.orderCount},${summaryData.avgOrderValue}\n`;

    try {
      wx.setStorageSync('exportFinanceReport', csvContent);
      wx.showToast({ title: '导出成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '导出失败', icon: 'none' });
    }
  },

  onShareAppMessage() {
    return {
      title: '财务报表',
      path: '/pages/merchant/finance/report'
    };
  }
});