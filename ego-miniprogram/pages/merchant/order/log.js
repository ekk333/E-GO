Page({
  data: {
    logs: [],
    filteredLogs: [],

    dateRange: 'all',
    dateRangeOptions: [
      { id: 'all', name: '全部时间' },
      { id: 'today', name: '今天' },
      { id: 'week', name: '本周' },
      { id: 'month', name: '本月' }
    ],

    showFilterModal: false,

    statData: {
      total: 0,
      todayCount: 0,
      weekCount: 0
    }
  },

  onLoad() {
    this.loadLogs();
    this.calculateStats();
  },

  onShow() {
    this.loadLogs();
    this.calculateStats();
  },

  onPullDownRefresh() {
    this.loadLogs();
    this.calculateStats();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadLogs() {
    try {
      const logs = wx.getStorageSync('verifyLogs') || [];
      this.setData({ logs });
      this.applyFilters();
    } catch (e) {}
  },

  calculateStats() {
    const logs = wx.getStorageSync('verifyLogs') || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    let todayCount = 0;
    let weekCount = 0;

    logs.forEach(log => {
      const logDate = new Date(log.verifyTime);
      logDate.setHours(0, 0, 0, 0);

      if (logDate >= today) {
        todayCount++;
      }
      if (logDate >= weekStart) {
        weekCount++;
      }
    });

    this.setData({
      statData: {
        total: logs.length,
        todayCount,
        weekCount
      }
    });
  },

  applyFilters() {
    let filtered = [...this.data.logs];

    const { dateRange } = this.data;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dateRange === 'today') {
      filtered = filtered.filter(log => {
        const logDate = new Date(log.verifyTime);
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === today.getTime();
      });
    } else if (dateRange === 'week') {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());

      filtered = filtered.filter(log => {
        const logDate = new Date(log.verifyTime);
        logDate.setHours(0, 0, 0, 0);
        return logDate >= weekStart;
      });
    } else if (dateRange === 'month') {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

      filtered = filtered.filter(log => {
        const logDate = new Date(log.verifyTime);
        logDate.setHours(0, 0, 0, 0);
        return logDate >= monthStart;
      });
    }

    const groupedLogs = this.groupByDate(filtered);
    this.setData({ filteredLogs: groupedLogs });
  },

  groupByDate(logs) {
    const groups = {};
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    logs.forEach(log => {
      const logDate = new Date(log.verifyTime);
      let dateKey;

      const logDateStr = logDate.toDateString();
      if (logDateStr === today.toDateString()) {
        dateKey = '今天';
      } else if (logDateStr === yesterday.toDateString()) {
        dateKey = '昨天';
      } else {
        dateKey = `${logDate.getMonth() + 1}月${logDate.getDate()}日`;
      }

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(log);
    });

    const result = [];
    for (const key in groups) {
      result.push({
        date: key,
        logs: groups[key]
      });
    }
    return result;
  },

  switchDateRange(e) {
    const rangeId = e.currentTarget.dataset.id;
    this.setData({ dateRange: rangeId });
    this.applyFilters();
  },

  showFilter() {
    this.setData({ showFilterModal: true });
  },

  closeFilter() {
    this.setData({ showFilterModal: false });
  },

  selectDateRange(e) {
    const rangeId = e.currentTarget.dataset.id;
    this.setData({ dateRange: rangeId, showFilterModal: false });
    this.applyFilters();
  },

  goToOrderDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/merchant/order/detail?id=' + orderId });
  },

  exportLogs() {
    const logs = this.data.filteredLogs;
    if (logs.length === 0) {
      wx.showToast({ title: '暂无记录可导出', icon: 'none' });
      return;
    }

    let csvContent = '核销时间,订单号,客户姓名,核销人\n';

    logs.forEach(group => {
      group.logs.forEach(log => {
        csvContent += `${log.verifyTime},${log.orderNo},${log.customerName},${log.operator}\n`;
      });
    });

    try {
      wx.setStorageSync('exportVerifyLogs', csvContent);
      wx.showToast({ title: '导出成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '导出失败', icon: 'none' });
    }
  },

  onShareAppMessage() {
    return {
      title: '核销日志',
      path: '/pages/merchant/order/log'
    };
  }
});