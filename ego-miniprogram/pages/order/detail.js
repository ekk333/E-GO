Page({
  data: {
    isLeader: false,
    order: null,
    orderId: null,

    showPickupCode: false,
    showServiceContact: false,

    afterSaleSteps: [
      { status: 'apply', name: '提交申请', completed: true },
      { status: 'review', name: '商家审核', completed: false, current: true },
      { status: 'refund', name: '退款中', completed: false },
      { status: 'complete', name: '退款完成', completed: false }
    ]
  },

  onLoad(options) {
    this.setData({ orderId: options.id });
    this.checkUserRole();
    this.loadOrderDetail();
  },

  onShow() {
    this.checkUserRole();
    this.loadOrderDetail();
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.isLeader) {
        this.setData({ isLeader: true });
      }
    } catch (e) {}
  },

  loadOrderDetail() {
    try {
      const orders = wx.getStorageSync('orders') || [];
      const order = orders.find(o => String(o.id) === String(this.data.orderId));
      if (order) {
        this.setData({ order });
      }
    } catch (e) {
      console.error('加载订单详情失败', e);
    }
  },

  togglePickupCode() {
    this.setData({ showPickupCode: !this.data.showPickupCode });
  },

  copyPickupCode() {
    if (this.data.order && this.data.order.pickupCode) {
      wx.setClipboardData({
        data: this.data.order.pickupCode,
        success: () => {
          wx.showToast({ title: '取货码已复制', icon: 'success' });
        }
      });
    }
  },

  copyOrderNo() {
    if (this.data.order) {
      wx.setClipboardData({
        data: this.data.order.orderNo,
        success: () => {
          wx.showToast({ title: '订单号已复制', icon: 'success' });
        }
      });
    }
  },

  cancelOrder() {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该订单吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateOrderStatus('closed', '已关闭', '订单已取消');
          wx.showToast({ title: '订单已取消', icon: 'success' });
          setTimeout(() => {
            wx.navigateBack();
          }, 1000);
        }
      }
    });
  },

  payOrder() {
    wx.showToast({ title: '支付成功', icon: 'success' });
    this.updateOrderStatus('pending_pickup', '待自提', '请到自提点取货');
  },

  remindDelivery() {
    wx.showToast({ title: '已提醒商家发货', icon: 'success' });
  },

  confirmReceipt() {
    wx.showModal({
      title: '确认收货',
      content: '确定已经收到商品吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateOrderStatus('completed', '已完成', '交易已完成');
          wx.showToast({ title: '已确认收货', icon: 'success' });
        }
      }
    });
  },

  applyAfterSale() {
    wx.navigateTo({
      url: `/pages/after-sale/apply?orderId=${this.data.orderId}`
    });
  },

  contactService() {
    this.setData({ showServiceContact: true });
  },

  hideServiceContact() {
    this.setData({ showServiceContact: false });
  },

  callService() {
    wx.makePhoneCall({
      phoneNumber: '0755-12345678',
      fail: () => {
        wx.showToast({ title: '拨打失败', icon: 'none' });
      }
    });
  },

  buyAgain() {
    if (this.data.order) {
      this.data.order.products.forEach(product => {
        wx.navigateTo({
          url: `/pages/product/detail?id=${product.productId}`
        });
      });
    }
  },

  viewAfterSaleDetail() {
    wx.navigateTo({
      url: `/pages/after-sale/detail?orderId=${this.data.orderId}`
    });
  },

  updateOrderStatus(status, statusText, statusDesc) {
    try {
      let orders = wx.getStorageSync('orders') || [];
      const index = orders.findIndex(o => o.id === this.data.orderId);
      if (index > -1) {
        orders[index] = {
          ...orders[index],
          status,
          statusText,
          statusDesc,
          closeTime: status === 'closed' ? new Date().toLocaleString() : orders[index].closeTime
        };
        wx.setStorageSync('orders', orders);
        this.setData({ order: orders[index] });
      }
    } catch (e) {}
  },

  onShareAppMessage() {
    if (this.data.order) {
      return {
        title: `订单 ${this.data.order.orderNo}`,
        path: `/pages/order/detail?id=${this.data.orderId}`
      };
    }
  }
});