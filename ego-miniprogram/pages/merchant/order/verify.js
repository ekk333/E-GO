Page({
  data: {
    scanMode: true,
    manualMode: false,

    verifyCode: '',
    scanResult: null,
    showResult: false,

    recentVerifies: [],

    isScanning: false
  },

  onLoad(options) {
    if (options.orderId) {
      this.setData({ targetOrderId: parseInt(options.orderId) });
    }
    this.loadRecentVerifies();
  },

  onShow() {
    this.loadRecentVerifies();
  },

  loadRecentVerifies() {
    try {
      const logs = wx.getStorageSync('verifyLogs') || [];
      this.setData({ recentVerifies: logs.slice(0, 10) });
    } catch (e) {}
  },

  switchToManual() {
    this.setData({
      scanMode: false,
      manualMode: true,
      scanResult: null,
      showResult: false,
      verifyCode: ''
    });
  },

  switchToScan() {
    this.setData({
      scanMode: true,
      manualMode: false,
      scanResult: null,
      showResult: false,
      verifyCode: ''
    });
  },

  startScan() {
    if (this.data.isScanning) return;

    this.setData({ isScanning: true });

    wx.scanCode({
      success: (res) => {
        this.setData({ isScanning: false });
        this.handleScanResult(res.result || res.code);
      },
      fail: (err) => {
        this.setData({ isScanning: false });
        wx.showToast({
          title: '扫码失败，请重试',
          icon: 'none'
        });
      }
    });
  },

  handleScanResult(code) {
    if (!code) {
      wx.showToast({ title: '无效的核销码', icon: 'none' });
      return;
    }

    const orders = wx.getStorageSync('merchantOrders') || [];
    const order = orders.find(o => o.pickupCode === code || o.orderNo === code);

    if (!order) {
      wx.showToast({ title: '未找到该订单', icon: 'none' });
      return;
    }

    if (order.status !== 'pending_pickup') {
      wx.showToast({ title: '该订单不是待自提状态', icon: 'none' });
      return;
    }

    this.setData({
      scanResult: order,
      showResult: true
    });
  },

  onVerifyCodeInput(e) {
    this.setData({ verifyCode: e.detail.value });
  },

  searchOrder() {
    const { verifyCode } = this.data;
    if (!verifyCode.trim()) {
      wx.showToast({ title: '请输入核销码', icon: 'none' });
      return;
    }
    this.handleScanResult(verifyCode.trim());
  },

  confirmVerify() {
    const { scanResult } = this.data;
    if (!scanResult) return;

    wx.showModal({
      title: '确认核销',
      content: `确定要核销订单 ${scanResult.orderNo} 吗？`,
      success: (res) => {
        if (res.confirm) {
          this.performVerify(scanResult);
        }
      }
    });
  },

  performVerify(order) {
    const orders = wx.getStorageSync('merchantOrders') || [];
    const index = orders.findIndex(o => o.id === order.id);

    if (index === -1) {
      wx.showToast({ title: '订单不存在', icon: 'none' });
      return;
    }

    const now = new Date();
    const verifyTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    orders[index].status = 'completed';
    orders[index].statusText = '已完成';
    orders[index].verifyTime = verifyTime;

    orders[index].logs = orders[index].logs || [];
    orders[index].logs.push({
      type: 'verify',
      time: verifyTime,
      operator: '商家操作员',
      content: '扫码核销'
    });

    const verifyLog = {
      id: Date.now(),
      orderId: orders[index].id,
      orderNo: orders[index].orderNo,
      customerName: orders[index].customerName,
      verifyTime: verifyTime,
      operator: '商家操作员'
    };

    const allLogs = wx.getStorageSync('verifyLogs') || [];
    allLogs.unshift(verifyLog);
    wx.setStorageSync('verifyLogs', allLogs);

    wx.setStorageSync('merchantOrders', orders);

    wx.showToast({ title: '核销成功', icon: 'success' });

    setTimeout(() => {
      this.setData({
        scanResult: null,
        showResult: false,
        verifyCode: ''
      });
      this.loadRecentVerifies();
    }, 1500);
  },

  cancelVerify() {
    this.setData({
      scanResult: null,
      showResult: false,
      verifyCode: ''
    });
  },

  goToOrderDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/merchant/order/detail?id=' + orderId });
  },

  goToLogs() {
    wx.navigateTo({ url: '/pages/merchant/order/log' });
  },

  onShareAppMessage() {
    return {
      title: '扫码核销',
      path: '/pages/merchant/order/verify'
    };
  }
});