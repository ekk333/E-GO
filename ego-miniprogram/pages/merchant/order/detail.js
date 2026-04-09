Page({
  data: {
    orderId: null,
    order: null,

    showRemarkModal: false,
    remarkText: '',

    showLogModal: false,
    orderLogs: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ orderId: parseInt(options.id) });
      this.loadOrder();
    }
  },

  onShow() {
    if (this.data.orderId) {
      this.loadOrder();
    }
  },

  loadOrder() {
    try {
      const orders = wx.getStorageSync('merchantOrders') || [];
      const order = orders.find(o => o.id === this.data.orderId);
      if (order) {
        const products = wx.getStorageSync('merchantProducts') || [];
        const productDetails = (order.products || []).map(op => {
          const product = products.find(p => p.id === op.productId) || {};
          return {
            ...op,
            name: product.name || op.name || '商品',
            image: product.image || ''
          };
        });

        const statusMap = {
          'pending': '待支付',
          'preparing': '待备货',
          'pending_pickup': '待自提',
          'completed': '已完成',
          'after_sale': '售后中',
          'closed': '已关闭'
        };

        order.statusText = statusMap[order.status] || order.statusText;

        this.setData({
          order: { ...order, productDetails }
        });
      }
    } catch (e) {}
  },

  showQuickActions() {
    const { order } = this.data;
    if (!order) return;

    const actionList = [];

    if (order.status === 'pending') {
      actionList.push('关闭订单', '添加备注');
    } else if (order.status === 'preparing') {
      actionList.push('标记备货完成', '添加备注');
    } else if (order.status === 'pending_pickup') {
      actionList.push('核销订单', '添加备注');
    } else if (order.status === 'completed') {
      actionList.push('查看核销记录', '添加备注');
    }

    wx.showActionSheet({
      itemList: actionList,
      success: (res) => {
        const action = actionList[res.tapIndex];
        if (action === '关闭订单') {
          this.closeOrder();
        } else if (action === '标记备货完成') {
          this.markPreparing();
        } else if (action === '核销订单') {
          this.verifyOrder();
        } else if (action === '查看核销记录') {
          this.showLogModalFn();
        } else if (action === '添加备注') {
          this.showRemarkModalFn();
        }
      }
    });
  },

  closeOrder() {
    wx.showModal({
      title: '确认关闭订单',
      content: '确定要关闭该订单吗？',
      success: (res) => {
        if (res.confirm) {
          const orders = wx.getStorageSync('merchantOrders') || [];
          const index = orders.findIndex(o => o.id === this.data.orderId);
          if (index > -1) {
            orders[index].status = 'closed';
            orders[index].statusText = '已关闭';

            const now = new Date();
            const logTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            orders[index].logs = orders[index].logs || [];
            orders[index].logs.push({
              type: 'close',
              time: logTime,
              operator: '商家操作员',
              content: '关闭订单'
            });

            wx.setStorageSync('merchantOrders', orders);
            this.loadOrder();
            wx.showToast({ title: '订单已关闭', icon: 'success' });
          }
        }
      }
    });
  },

  markPreparing() {
    const orders = wx.getStorageSync('merchantOrders') || [];
    const index = orders.findIndex(o => o.id === this.data.orderId);
    if (index > -1) {
      orders[index].status = 'pending_pickup';
      orders[index].statusText = '待自提';

      const now = new Date();
      const logTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      orders[index].logs = orders[index].logs || [];
      orders[index].logs.push({
        type: 'prepare',
        time: logTime,
        operator: '商家操作员',
        content: '标记备货完成'
      });

      wx.setStorageSync('merchantOrders', orders);
      this.loadOrder();
      wx.showToast({ title: '已标记备货完成', icon: 'success' });
    }
  },

  verifyOrder() {
    wx.navigateTo({ url: '/pages/merchant/order/list?verify=' + this.data.orderId });
    setTimeout(() => {
      wx.eventCenter && wx.eventCenter.trigger('verifyOrder', this.data.orderId);
    }, 500);
  },

  showLogModalFn() {
    const { order } = this.data;
    this.setData({
      orderLogs: order.logs || [],
      showLogModal: true
    });
  },

  closeLogModal() {
    this.setData({ showLogModal: false });
  },

  showRemarkModalFn() {
    const { order } = this.data;
    this.setData({
      remarkText: order.remark || '',
      showRemarkModal: true
    });
  },

  onRemarkInput(e) {
    this.setData({ remarkText: e.detail.value });
  },

  saveRemark() {
    const { remarkText } = this.data;
    const orders = wx.getStorageSync('merchantOrders') || [];
    const index = orders.findIndex(o => o.id === this.data.orderId);
    if (index > -1) {
      orders[index].remark = remarkText;

      const now = new Date();
      const logTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      orders[index].logs = orders[index].logs || [];
      orders[index].logs.push({
        type: 'remark',
        time: logTime,
        operator: '商家操作员',
        content: '添加备注：' + remarkText
      });

      wx.setStorageSync('merchantOrders', orders);
      this.setData({ showRemarkModal: false });
      this.loadOrder();
      wx.showToast({ title: '备注已保存', icon: 'success' });
    }
  },

  closeRemarkModal() {
    this.setData({ showRemarkModal: false });
  },

  callCustomer() {
    const { order } = this.data;
    if (order && order.customerPhone) {
      wx.makePhoneCall({
        phoneNumber: order.customerPhone,
        success: () => {
          const orders = wx.getStorageSync('merchantOrders') || [];
          const index = orders.findIndex(o => o.id === this.data.orderId);
          if (index > -1) {
            const now = new Date();
            const logTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            orders[index].logs = orders[index].logs || [];
            orders[index].logs.push({
              type: 'contact',
              time: logTime,
              operator: '商家操作员',
              content: '拨打客户电话'
            });
            wx.setStorageSync('merchantOrders', orders);
          }
        }
      });
    }
  },

  copyOrderNo() {
    const { order } = this.data;
    if (order) {
      wx.setClipboardData({
        data: order.orderNo,
        success: () => {
          wx.showToast({ title: '已复制', icon: 'success' });
        }
      });
    }
  },

  onShareAppMessage() {
    return {
      title: '订单详情',
      path: '/pages/merchant/order/detail?id=' + (this.data.orderId || '')
    };
  }
});