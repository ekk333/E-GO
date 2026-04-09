const app = getApp();

const PAY_TIMEOUT = 15 * 60;
const ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  CLOSED: 'closed',
  CANCELLED: 'cancelled'
};

Page({
  data: {
    orderProducts: [],
    orderType: 'retail',
    groupInfo: null,
    orderAmount: {
      goodsAmount: 0,
      discountAmount: 0,
      totalAmount: 0
    },
    selectedAddress: null,
    selectedPickup: null,
    pickupPoints: [],
    orderRemark: '',
    availableCoupons: [],
    allCoupons: [],
    selectedCoupon: null,
    promoteDiscount: 0,
    isPromoteOrder: false,
    leaderInfo: null,
    showCoupon: false,
    showPayment: false,
    showPayResult: false,
    payMethod: 'wechat',
    userBalance: 0,
    isSubmitting: false,
    isPaying: false,
    payResult: '',
    payFailReason: '',
    stockWarning: '',
    pickupWarning: '',
    countdownTime: '',
    orderId: '',
    countdownTimer: null
  },

  onLoad(options) {
    if (options.data) {
      try {
        const orderData = JSON.parse(decodeURIComponent(options.data));
        this.initOrderData(orderData);
      } catch (e) {
        wx.showToast({ title: '订单数据异常', icon: 'none' });
      }
    }
    this.loadAddress();
    this.loadPickupPoints();
    this.loadCoupons();
    this.checkUserRole();
  },

  onUnload() {
    this.clearCountdown();
  },

  initOrderData(data) {
    const products = data.products || [data];
    const goodsAmount = products.reduce((sum, p) => sum + parseFloat(p.price) * p.quantity, 0);

    const isGroupOrder = data.orderType === 'group_join' || data.orderType === 'group_create';
    const groupInfo = data.groupInfo || null;

    this.setData({
      orderProducts: products,
      orderType: data.orderType || 'retail',
      groupInfo: groupInfo,
      orderAmount: {
        goodsAmount: goodsAmount.toFixed(2),
        discountAmount: 0,
        totalAmount: goodsAmount.toFixed(2)
      }
    });

    if (isGroupOrder) {
      wx.showModal({
        title: '拼团订单',
        content: groupInfo && groupInfo.isGroupLeader ? '您正在发起拼团' : '您正在参与拼团',
        showCancel: false
      });
    }
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.role === 'leader') {
        this.setData({
          isPromoteOrder: true,
          leaderInfo: { id: userInfo.id, name: userInfo.name || '团长' }
        });
      }
    } catch (e) {}
  },

  loadAddress() {
    try {
      const address = wx.getStorageSync('selectedAddress');
      if (address) {
        this.setData({ selectedAddress: address });
      }
    } catch (e) {}
  },

  loadPickupPoints() {
    const mockPickupPoints = [
      { id: 1, name: '南山区自提点', distance: 0.5, status: 'open' },
      { id: 2, name: '科技园自提点', distance: 1.2, status: 'open' },
      { id: 3, name: '后海自提点', distance: 2.0, status: 'closed' }
    ];
    this.setData({ pickupPoints: mockPickupPoints });
    if (mockPickupPoints.length > 0) {
      const openPoint = mockPickupPoints.find(p => p.status === 'open');
      this.setData({ selectedPickup: openPoint || mockPickupPoints[0] });
      if (openPoint && openPoint.status === 'closed') {
        this.setData({ pickupWarning: '部分自提点已关闭，请重新选择' });
      }
    }
  },

  loadCoupons() {
    const mockCoupons = [
      { id: 1, name: '新人专享券', amount: 5, condition: '满20可用', endTime: '2026-04-15', disabled: false },
      { id: 2, name: '限时满减券', amount: 10, condition: '满50可用', endTime: '2026-04-10', disabled: false },
      { id: 3, name: '运费券', amount: 5, condition: '满99可用', endTime: '2026-04-20', disabled: false },
      { id: 4, name: '折扣券', amount: 3, condition: '满10可用', endTime: '2026-03-31', disabled: true }
    ];

    const totalAmount = parseFloat(this.data.orderAmount.goodsAmount);
    const available = mockCoupons.filter(c => !c.disabled && totalAmount >= parseFloat(c.condition.replace(/[^0-9.]/g, '')));

    this.setData({
      allCoupons: mockCoupons,
      availableCoupons: available
    });
  },

  chooseAddress() {
    wx.chooseAddress({
      success: (res) => {
        const address = {
          name: res.userName,
          phone: res.telNumber,
          province: res.provinceName,
          city: res.cityName,
          district: res.countyName,
          detail: res.detailInfo,
          distance: this.calculateDistance(res)
        };
        this.setData({ selectedAddress: address });
        try {
          wx.setStorageSync('selectedAddress', address);
        } catch (e) {}
      }
    });
  },

  calculateDistance(address) {
    return (Math.random() * 3).toFixed(1);
  },

  showPickupPoints() {
    wx.showActionSheet({
      itemList: this.data.pickupPoints.map(p =>
        `${p.name} (${p.distance}km) ${p.status === 'closed' ? '[已关闭]' : ''}`
      ),
      success: (res) => {
        const selected = this.data.pickupPoints[res.tapIndex];
        if (selected.status === 'closed') {
          wx.showToast({ title: '该自提点已关闭', icon: 'none' });
          return;
        }
        this.setData({
          selectedPickup: selected,
          pickupWarning: ''
        });
      }
    });
  },

  onRemarkInput(e) {
    this.setData({ orderRemark: e.detail.value });
  },

  showCouponPopup() {
    this.setData({ showCoupon: true });
  },

  closeCouponPopup() {
    this.setData({ showCoupon: false });
  },

  selectCoupon(e) {
    const couponId = e.currentTarget.dataset.id;
    if (couponId === 'none') {
      this.setData({ selectedCoupon: null });
      this.recalculateAmount();
      this.closeCouponPopup();
      return;
    }

    const coupon = this.data.allCoupons.find(c => c.id == couponId);
    if (coupon && coupon.disabled) return;

    this.setData({ selectedCoupon: coupon });
    this.recalculateAmount();
    this.closeCouponPopup();
  },

  recalculateAmount() {
    const { goodsAmount } = this.data.orderAmount;
    let discountAmount = 0;

    if (this.data.selectedCoupon) {
      discountAmount = parseFloat(this.data.selectedCoupon.amount);
    }

    let promoteDiscount = 0;
    if (this.data.isPromoteOrder && this.data.leaderInfo) {
      promoteDiscount = (goodsAmount * 0.05).toFixed(2);
    }

    const totalAmount = Math.max(0, goodsAmount - discountAmount - promoteDiscount).toFixed(2);

    this.setData({
      promoteDiscount,
      orderAmount: {
        goodsAmount: parseFloat(goodsAmount).toFixed(2),
        discountAmount: discountAmount.toFixed(2),
        totalAmount
      }
    });
  },

  validateOrder() {
    const { orderProducts, selectedPickup, selectedCoupon } = this.data;
    let valid = true;
    let warnings = [];

    for (const product of orderProducts) {
      if (product.stock !== undefined && product.stock < product.quantity) {
        this.setData({ stockWarning: `商品【${product.name}】库存不足，当前库存${product.stock}` });
        valid = false;
        break;
      }
    }

    if (!selectedPickup) {
      wx.showToast({ title: '请选择自提点', icon: 'none' });
      valid = false;
    } else if (selectedPickup.status === 'closed') {
      this.setData({ pickupWarning: '所选自提点已关闭，请重新选择' });
      wx.showToast({ title: '所选自提点已关闭', icon: 'none' });
      valid = false;
    }

    if (selectedCoupon && selectedCoupon.disabled) {
      wx.showToast({ title: '优惠券已失效', icon: 'none' });
      valid = false;
    }

    return valid;
  },

  submitOrder() {
    if (this.data.isSubmitting) return;

    if (!this.validateOrder()) {
      return;
    }

    this.setData({ isSubmitting: true });

    const orderData = {
      id: 'ORD' + Date.now(),
      products: this.data.orderProducts,
      orderType: this.data.orderType,
      groupInfo: this.data.groupInfo,
      address: this.data.selectedAddress,
      pickup: this.data.selectedPickup,
      coupon: this.data.selectedCoupon,
      remark: this.data.orderRemark,
      leader: this.data.leaderInfo,
      amount: this.data.orderAmount,
      status: ORDER_STATUS.PENDING,
      createTime: new Date().toISOString()
    };

    try {
      let orders = wx.getStorageSync('orders') || [];
      orders.unshift(orderData);
      wx.setStorageSync('orders', orders);
    } catch (e) {}

    this.setData({
      orderId: orderData.id,
      isSubmitting: false,
      showPayment: true
    });

    this.startCountdown();
  },

  startCountdown() {
    let remaining = PAY_TIMEOUT;

    this.clearCountdown();

    const timer = setInterval(() => {
      remaining--;

      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;
      const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

      this.setData({ countdownTime: timeStr });

      if (remaining <= 0) {
        this.clearCountdown();
        this.handlePayTimeout();
      }
    }, 1000);

    this.setData({ countdownTimer: timer });
  },

  clearCountdown() {
    const { countdownTimer } = this.data;
    if (countdownTimer) {
      clearInterval(countdownTimer);
      this.setData({ countdownTimer: null });
    }
  },

  handlePayTimeout() {
    try {
      let orders = wx.getStorageSync('orders') || [];
      const index = orders.findIndex(o => o.id === this.data.orderId);
      if (index > -1) {
        orders[index].status = ORDER_STATUS.CLOSED;
        orders[index].closeReason = '支付超时';
        wx.setStorageSync('orders', orders);
      }
    } catch (e) {}

    this.closePaymentPopup();
    wx.showToast({ title: '订单已超时关闭', icon: 'none' });
  },

  closePaymentPopup() {
    this.setData({ showPayment: false });
    this.clearCountdown();
  },

  selectPayMethod(e) {
    const method = e.currentTarget.dataset.method;
    this.setData({ payMethod: method });
  },

  doPayment() {
    if (this.data.isPaying) return;

    this.setData({ isPaying: true });

    if (this.data.payMethod === 'balance') {
      const balance = parseFloat(this.data.userBalance || 0);
      const total = parseFloat(this.data.orderAmount.totalAmount);
      if (balance < total) {
        wx.showToast({ title: '余额不足', icon: 'none' });
        this.setData({ isPaying: false });
        return;
      }
    }

    wx.login({
      success: (res) => {
        if (res.code) {
          this.processPayment(res.code);
        } else {
          this.handlePayFail('获取支付凭证失败');
        }
      },
      fail: () => {
        this.handlePayFail('微信登录失败');
      }
    });
  },

  processPayment(code) {
    setTimeout(() => {
      const success = Math.random() > 0.1;

      if (success) {
        this.handlePaySuccess();
      } else {
        this.handlePayFail('网络波动，请稍后重试');
      }
    }, 1500);
  },

  handlePaySuccess() {
    this.clearCountdown();

    try {
      let orders = wx.getStorageSync('orders') || [];
      const index = orders.findIndex(o => o.id === this.data.orderId);
      if (index > -1) {
        orders[index].status = ORDER_STATUS.PAID;
        orders[index].payTime = new Date().toISOString();
        wx.setStorageSync('orders', orders);
      }
    } catch (e) {}

    wx.showToast({ title: '支付成功', icon: 'success' });

    this.setData({
      isPaying: false,
      showPayment: false,
      showPayResult: true,
      payResult: 'success'
    });

    this.sendPayNotify();
  },

  handlePayFail(reason) {
    this.setData({
      isPaying: false,
      showPayResult: true,
      payResult: 'fail',
      payFailReason: reason
    });
  },

  retryPayment() {
    this.setData({ showPayResult: false, showPayment: true });
    this.startCountdown();
  },

  closePayResult() {
    this.setData({ showPayResult: false });
    wx.navigateBack();
  },

  goToOrderDetail() {
    wx.redirectTo({
      url: `/pages/order/detail?id=${this.data.orderId}`
    });
  },

  sendPayNotify() {
    console.log('发送支付成功通知');
  }
});
