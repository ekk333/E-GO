Page({
  data: {
    order: null,
    orderId: null,

    afterSaleType: 'refund',
    afterSaleTypes: [
      { value: 'refund', label: '仅退款' },
      { value: 'return_refund', label: '退货退款' }
    ],

    reasons: [
      '商品质量问题',
      '商品与描述不符',
      '拍错/多拍',
      '不想要了',
      '其他'
    ],
    reasonIndex: 0,

    refundAmount: 0,
    maxRefundAmount: 0,

    description: '',
    images: [],

    agreementChecked: false
  },

  onLoad(options) {
    this.setData({ orderId: parseInt(options.orderId) });
    this.loadOrderInfo();
  },

  loadOrderInfo() {
    try {
      const orders = wx.getStorageSync('orders') || [];
      const order = orders.find(o => o.id === this.data.orderId);
      if (order) {
        const maxRefund = order.totalAmount;
        this.setData({
          order,
          refundAmount: maxRefund,
          maxRefundAmount: maxRefund
        });
      }
    } catch (e) {
      console.error('加载订单失败', e);
    }
  },

  selectAfterSaleType(e) {
    const type = e.currentTarget.dataset.value;
    this.setData({ afterSaleType: type });
  },

  bindReasonChange(e) {
    this.setData({ reasonIndex: e.detail.value });
  },

  bindAmountInput(e) {
    const amount = parseFloat(e.detail.value) || 0;
    if (amount > this.data.maxRefundAmount) {
      wx.showToast({ title: '不能超过最大退款金额', icon: 'none' });
      return;
    }
    this.setData({ refundAmount: amount });
  },

  bindDescriptionInput(e) {
    this.setData({ description: e.detail.value });
  },

  toggleAgreement() {
    this.setData({ agreementChecked: !this.data.agreementChecked });
  },

  chooseImage() {
    if (this.data.images.length >= 5) {
      wx.showToast({ title: '最多上传5张图片', icon: 'none' });
      return;
    }
    wx.chooseImage({
      count: 5 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          images: [...this.data.images, ...res.tempFilePaths]
        });
      }
    });
  },

  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images.filter((_, i) => i !== index);
    this.setData({ images });
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      urls: this.data.images,
      current: url
    });
  },

  submitApply() {
    const { afterSaleType, reasonIndex, refundAmount, description, images, agreementChecked, order } = this.data;

    if (!agreementChecked) {
      wx.showToast({ title: '请阅读并同意售后协议', icon: 'none' });
      return;
    }

    if (!description || description.trim().length < 10) {
      wx.showToast({ title: '请详细描述问题（至少10个字）', icon: 'none' });
      return;
    }

    if (refundAmount <= 0) {
      wx.showToast({ title: '请输入正确的退款金额', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    setTimeout(() => {
      try {
        let orders = wx.getStorageSync('orders') || [];
        const orderIndex = orders.findIndex(o => o.id === this.data.orderId);
        if (orderIndex > -1) {
          orders[orderIndex] = {
            ...orders[orderIndex],
            status: 'after_sale',
            statusText: '售后中',
            statusDesc: '商家正在处理您的售后申请',
            afterSaleInfo: {
              type: afterSaleType === 'refund' ? '仅退款' : '退货退款',
              reason: this.data.reasons[reasonIndex],
              description,
              images,
              status: '商家审核中',
              applyTime: new Date().toLocaleString(),
              refundAmount
            }
          };
          wx.setStorageSync('orders', orders);
        }

        let afterSales = wx.getStorageSync('afterSales') || [];
        afterSales.unshift({
          id: Date.now(),
          orderId: this.data.orderId,
          orderNo: order.orderNo,
          type: afterSaleType === 'refund' ? '仅退款' : '退货退款',
          reason: this.data.reasons[reasonIndex],
          description,
          images,
          status: '商家审核中',
          applyTime: new Date().toLocaleString(),
          refundAmount
        });
        wx.setStorageSync('afterSales', afterSales);

      } catch (e) {
        console.error('保存售后失败', e);
      }

      wx.hideLoading();
      wx.showToast({ title: '申请提交成功', icon: 'success' });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }, 1000);
  },

  viewAgreement() {
    wx.showModal({
      title: '售后协议',
      content: '1. 仅退款：商品未收到或商家同意情况下申请\n2. 退货退款：需退还商品，商家确认收货后退款\n3. 退款将在1-7个工作日内原路返回\n4. 团长订单退款将扣减相应佣金和晋升进度',
      showCancel: false,
      confirmText: '我已知晓'
    });
  }
});