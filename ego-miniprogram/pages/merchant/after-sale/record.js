Page({
  data: {
    recordList: [],
    filteredList: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'completed', name: '已退款' },
      { id: 'rejected', name: '已拒绝' }
    ],
    activeFilter: 'all',

    dateRange: 'all',

    statistics: {
      totalCount: 0,
      totalAmount: 0,
      refundCount: 0,
      rejectCount: 0
    },

    currentRecord: null,
    showDetailModal: false
  },

  onLoad() {
    this.loadRecords();
  },

  onShow() {
    this.loadRecords();
  },

  onPullDownRefresh() {
    this.loadRecords();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadRecords() {
    try {
      let list = wx.getStorageSync('afterSaleRecords') || this.getMockRecords();
      list = list.map(item => {
        const statusText = this.getStatusText(item.status);
        const typeText = item.type === 'refund' ? '仅退款' : '退货退款';
        return { ...item, statusText, typeText };
      });
      this.setData({ recordList: list });
      this.calculateStatistics();
      this.applyFilters();
    } catch (e) {}
  },

  getMockRecords() {
    const now = new Date();
    const records = [];
    for (let i = 0; i < 20; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(i / 3));
      const status = i % 3 === 0 ? 'rejected' : 'completed';
      records.push({
        id: i + 1,
        orderId: i + 1,
        orderNo: `MG2026040${String(5 - Math.floor(i / 5)).padStart(2, '0')}${(i % 5) + 1}`.padStart(17, '0'),
        type: i % 2 === 0 ? 'refund' : 'return',
        reason: ['商品损坏', '尺码不合适', '未收到货', '其他原因'][i % 4],
        amount: [68, 89, 128, 199, 328][i % 5],
        status: status,
        applyTime: this.formatDate(date),
        refundTime: status === 'completed' ? this.formatDate(new Date(date.getTime() + 86400000)) : null,
        refundAmount: status === 'completed' ? [68, 89, 128, 199, 328][i % 5] : 0,
        rejectReason: status === 'rejected' ? '不符合售后条件' : null,
        customerName: ['张三', '李四', '王五', '赵六', '钱七'][i % 5],
        productName: ['家居服套装', '抽绳束脚裤', '冰糖心苹果', '折叠双肩背包', '轻奢风睡衣'][i % 5],
        processTime: this.formatDate(new Date(date.getTime() + 86400000))
      });
    }
    return records;
  },

  getStatusText(status) {
    const statusMap = {
      completed: '已退款',
      rejected: '已拒绝'
    };
    return statusMap[status] || status;
  },

  calculateStatistics() {
    const list = this.data.recordList;
    const completed = list.filter(item => item.status === 'completed');
    const rejected = list.filter(item => item.status === 'rejected');
    const totalAmount = completed.reduce((sum, item) => sum + (item.refundAmount || 0), 0);

    this.setData({
      statistics: {
        totalCount: list.length,
        totalAmount: totalAmount.toFixed(2),
        refundCount: completed.length,
        rejectCount: rejected.length
      }
    });
  },

  applyFilters() {
    let filtered = [...this.data.recordList];

    if (this.data.activeFilter !== 'all') {
      filtered = filtered.filter(item => item.status === this.data.activeFilter);
    }

    if (this.data.dateRange !== 'all') {
      const now = new Date();
      let startDate;
      if (this.data.dateRange === 'today') {
        startDate = new Date(now.toDateString());
      } else if (this.data.dateRange === 'week') {
        startDate = new Date(now.getTime() - 7 * 86400000);
      } else if (this.data.dateRange === 'month') {
        startDate = new Date(now.getTime() - 30 * 86400000);
      }
      if (startDate) {
        filtered = filtered.filter(item => new Date(item.applyTime) >= startDate);
      }
    }

    this.setData({ filteredList: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  switchDateRange(e) {
    const rangeId = e.currentTarget.dataset.id;
    this.setData({ dateRange: rangeId });
    this.applyFilters();
  },

  showRecordDetail(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.recordList.find(r => r.id === id);
    if (item) {
      this.setData({ currentRecord: item, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}`;
  },

  goToList() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    return {
      title: '售后记录',
      path: '/pages/merchant/after-sale/record'
    };
  }
});