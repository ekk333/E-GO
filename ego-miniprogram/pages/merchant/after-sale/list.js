Page({
  data: {
    afterSaleList: [],
    filteredList: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'pending', name: '待处理' },
      { id: 'processing', name: '处理中' },
      { id: 'completed', name: '已完成' },
      { id: 'rejected', name: '已拒绝' }
    ],
    activeFilter: 'all',

    typeFilter: 'all',

    currentAfterSale: null,
    showDetailModal: false,

    showReturnAddressModal: false,
    returnAddressForm: {
      address: '',
      contact: '',
      phone: ''
    },

    showRefundModal: false,
    refundForm: {
      amount: ''
    }
  },

  onLoad() {
    this.loadAfterSaleList();
  },

  onShow() {
    this.loadAfterSaleList();
  },

  onPullDownRefresh() {
    this.loadAfterSaleList();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadAfterSaleList() {
    try {
      let list = wx.getStorageSync('afterSaleList') || this.getMockData();
      list = list.map(item => {
        const statusText = this.getStatusText(item.status);
        const typeText = item.type === 'refund' ? '仅退款' : '退货退款';
        return { ...item, statusText, typeText };
      });
      this.setData({ afterSaleList: list });
      this.applyFilters();
    } catch (e) {}
  },

  getMockData() {
    return [
      {
        id: 1,
        orderId: 1,
        orderNo: 'MG202604050001',
        type: 'refund',
        reason: '商品损坏',
        description: '收到商品时外包装破损，商品有划痕',
        amount: 199.00,
        status: 'pending',
        applyTime: '2026-04-05 14:30:00',
        evidenceImages: [],
        customerName: '张三',
        customerPhone: '138****1234',
        productName: '2024新款轻奢风家居服套装'
      },
      {
        id: 2,
        orderId: 2,
        orderNo: 'MG202604050002',
        type: 'return',
        reason: '尺码不合适',
        description: '尺码偏大，申请换货或退货',
        amount: 89.00,
        status: 'processing',
        applyTime: '2026-04-05 10:15:00',
        evidenceImages: [],
        customerName: '李四',
        customerPhone: '139****5678',
        productName: '简约现代抽绳束脚裤',
        returnAddress: null
      },
      {
        id: 3,
        orderId: 3,
        orderNo: 'MG202604040003',
        type: 'refund',
        reason: '未收到货',
        description: '超过预计发货时间未收到货',
        amount: 68.00,
        status: 'completed',
        applyTime: '2026-04-04 16:45:00',
        evidenceImages: [],
        customerName: '王五',
        customerPhone: '137****9012',
        productName: '新疆阿克苏冰糖心苹果5斤装',
        refundTime: '2026-04-04 18:30:00'
      },
      {
        id: 4,
        orderId: 4,
        orderNo: 'MG202604030004',
        type: 'return',
        reason: '其他',
        description: '不需要了',
        amount: 328.00,
        status: 'rejected',
        applyTime: '2026-04-03 09:20:00',
        evidenceImages: [],
        customerName: '赵六',
        customerPhone: '136****7890',
        productName: '轻便折叠双肩背包',
        rejectReason: '已超过7天无理由退货期限'
      }
    ];
  },

  getStatusText(status) {
    const statusMap = {
      pending: '待处理',
      processing: '处理中',
      completed: '已完成',
      rejected: '已拒绝'
    };
    return statusMap[status] || status;
  },

  applyFilters() {
    let filtered = [...this.data.afterSaleList];

    if (this.data.activeFilter !== 'all') {
      filtered = filtered.filter(item => item.status === this.data.activeFilter);
    }

    if (this.data.typeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === this.data.typeFilter);
    }

    this.setData({ filteredList: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  switchTypeFilter(e) {
    const typeId = e.currentTarget.dataset.id;
    this.setData({ typeFilter: typeId });
    this.applyFilters();
  },

  showAfterSaleDetail(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.afterSaleList.find(a => a.id === id);
    if (item) {
      this.setData({ currentAfterSale: item, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  approveAfterSale(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.afterSaleList.find(a => a.id === id);
    if (!item) return;

    if (item.type === 'return') {
      this.setData({ currentAfterSale: item, showReturnAddressModal: true });
    } else {
      wx.showModal({
        title: '确认退款',
        content: `确认退款 ¥${item.amount} 给用户？`,
        success: (res) => {
          if (res.confirm) {
            this.processRefund(id, item.amount);
          }
        }
      });
    }
  },

  rejectAfterSale() {
    const { currentAfterSale } = this.data;
    if (!currentAfterSale) return;

    wx.showModal({
      title: '拒绝售后',
      content: '请输入拒绝原因',
      editable: true,
      placeholderText: '拒绝原因',
      success: (res) => {
        if (res.confirm && res.content) {
          this.updateAfterSaleStatus(currentAfterSale.id, 'rejected', res.content);
        }
      }
    });
  },

  confirmReturnGoods() {
    const { currentAfterSale, returnAddressForm } = this.data;
    if (!currentAfterSale) return;

    if (!returnAddressForm.address || !returnAddressForm.contact || !returnAddressForm.phone) {
      wx.showToast({ title: '请填写完整退货信息', icon: 'none' });
      return;
    }

    try {
      const list = [...this.data.afterSaleList];
      const index = list.findIndex(item => item.id === currentAfterSale.id);
      if (index > -1) {
        list[index].status = 'processing';
        list[index].returnAddress = { ...returnAddressForm };
        list[index].processTime = this.formatTime(new Date());
        wx.setStorageSync('afterSaleList', list);
        this.setData({ afterSaleList: list, showReturnAddressModal: false, showDetailModal: false });
        this.applyFilters();
        wx.showToast({ title: '已确认退货，请等待用户退货', icon: 'success' });
      }
    } catch (e) {}
  },

  confirmReceiveGoods() {
    const { currentAfterSale } = this.data;
    if (!currentAfterSale) return;

    wx.showModal({
      title: '确认收货',
      content: '确认收到用户退回的商品？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ showRefundModal: true });
        }
      }
    });
  },

  showRefundModal() {
    const { currentAfterSale } = this.data;
    if (!currentAfterSale) return;

    this.setData({
      showRefundModal: true,
      refundForm: {
        amount: currentAfterSale.amount.toString()
      }
    });
  },

  closeRefundModal() {
    this.setData({ showRefundModal: false });
  },

  onRefundInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`refundForm.${field}`]: e.detail.value });
  },

  confirmRefund() {
    const { currentAfterSale, refundForm } = this.data;
    if (!currentAfterSale) return;

    const amount = parseFloat(refundForm.amount);
    if (!amount || amount <= 0) {
      wx.showToast({ title: '请输入正确退款金额', icon: 'none' });
      return;
    }

    this.processRefund(currentAfterSale.id, amount);
  },

  processRefund(id, amount) {
    try {
      const list = [...this.data.afterSaleList];
      const index = list.findIndex(item => item.id === id);
      if (index > -1) {
        list[index].status = 'completed';
        list[index].refundAmount = amount;
        list[index].refundTime = this.formatTime(new Date());
        wx.setStorageSync('afterSaleList', list);
        this.setData({ afterSaleList: list, showDetailModal: false, showRefundModal: false });
        this.applyFilters();
        wx.showToast({ title: '退款成功', icon: 'success' });
      }
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  },

  updateAfterSaleStatus(id, status, reason) {
    try {
      const list = [...this.data.afterSaleList];
      const index = list.findIndex(item => item.id === id);
      if (index > -1) {
        list[index].status = status;
        list[index].processTime = this.formatTime(new Date());
        if (reason) {
          list[index].rejectReason = reason;
        }
        wx.setStorageSync('afterSaleList', list);
        this.setData({ afterSaleList: list, showDetailModal: false });
        this.applyFilters();
        wx.showToast({ title: status === 'rejected' ? '已拒绝' : '操作成功', icon: 'success' });
      }
    } catch (e) {}
  },

  onReturnAddressInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`returnAddressForm.${field}`]: e.detail.value });
  },

  closeReturnAddressModal() {
    this.setData({ showReturnAddressModal: false });
  },

  formatTime(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
  },

  getStatistics() {
    const list = this.data.afterSaleList;
    const pending = list.filter(item => item.status === 'pending').length;
    const processing = list.filter(item => item.status === 'processing').length;
    const completed = list.filter(item => item.status === 'completed');
    const totalRefund = completed.reduce((sum, item) => sum + (item.refundAmount || 0), 0);
    return { pending, processing, totalRefund };
  },

  goToRecord() {
    wx.navigateTo({ url: '/pages/merchant/after-sale/record' });
  },

  goToSettings() {
    wx.navigateTo({ url: '/pages/merchant/after-sale/settings' });
  },

  onShareAppMessage() {
    return {
      title: '售后管理',
      path: '/pages/merchant/after-sale/list'
    };
  }
});