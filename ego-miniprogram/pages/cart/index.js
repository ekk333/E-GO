Page({
  data: {
    cartItems: [],
    invalidItems: [],
    selectAll: false,
    totalPrice: '0.00',
    originalPrice: '0.00',
    discountAmount: '0.00',
    selectedCount: 0,
    totalCount: 0,

    isLeader: false,
    totalCommission: '0.00',

    availableCoupons: [],
    selectedCoupon: null,
    canUseCoupon: false,

    pickupPoint: null,
    pickupPoints: [],

    showInvalidTips: false,
    showPickupSelector: false,
    showCouponSelector: false,

    notices: [],
    unreadCount: 0,
    showNoticePanel: false
  },

  timer: null,

  onLoad(options) {
    this.checkUserRole();
    this.loadCartData();
    this.loadPickupPoints();
    this.loadCoupons();
    this.loadNotices();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 6 });
    }
    this.refreshCartData();
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.isLeader) {
        this.setData({ isLeader: true });
      }
    } catch (e) {}
  },

  loadCartData() {
    try {
      let cartData = wx.getStorageSync('cartData') || [];
      cartData = cartData.map(item => ({
        ...item,
        checked: item.checked !== false,
        stockStatus: this.getStockStatus(item.stock, item.status),
        isInvalid: item.stock <= 0 || item.status === 'offline'
      }));
      this.setData({
        cartItems: cartData.filter(item => !item.isInvalid),
        invalidItems: cartData.filter(item => item.isInvalid),
        totalCount: cartData.length
      });
      this.calculateTotal();
    } catch (e) {
      console.error('加载购物车数据失败', e);
    }
  },

  refreshCartData() {
    this.loadCartData();
    this.checkProductUpdates();
  },

  getStockStatus(stock, status) {
    if (status === 'offline') return 'offline';
    if (stock <= 0) return 'out';
    if (stock < 5) return 'low';
    return 'normal';
  },

  checkProductUpdates() {
    const now = Date.now();
    const lastCheck = wx.getStorageSync('lastCartCheck') || 0;
    if (now - lastCheck < 300000) return;

    wx.setStorageSync('lastCartCheck', now);
    const notices = [];

    this.data.cartItems.forEach(item => {
      if (item.lastPrice && item.lastPrice > item.price) {
        notices.push({
          type: 'price_drop',
          productId: item.productId,
          title: '商品降价',
          content: `${item.name} 价格从 ¥${item.lastPrice} 降为 ¥${item.price}`,
          time: now
        });
      }
      if (item.stock < 5 && item.stock > 0) {
        notices.push({
          type: 'stock_low',
          productId: item.productId,
          title: '库存紧张',
          content: `${item.name} 仅剩 ${item.stock} 件`,
          time: now
        });
      }
    });

    if (notices.length > 0) {
      this.setData({ notices, unreadCount: notices.length });
      wx.setStorageSync('cartNotices', notices);
    }
  },

  loadPickupPoints() {
    try {
      const points = wx.getStorageSync('pickupPoints') || [];
      const defaultPoint = points.find(p => p.isDefault) || points[0];
      this.setData({
        pickupPoints: points,
        pickupPoint: defaultPoint || {
          id: 1,
          name: '默认自提点',
          address: '请选择自提点',
          phone: ''
        }
      });
    } catch (e) {}
  },

  loadCoupons() {
    try {
      const coupons = wx.getStorageSync('availableCoupons') || [];
      const validCoupons = coupons.filter(c => {
        const now = Date.now();
        return c.status === 'available' && c.endTime > now;
      });
      this.setData({ availableCoupons: validCoupons });
    } catch (e) {}
  },

  loadNotices() {
    try {
      const notices = wx.getStorageSync('cartNotices') || [];
      this.setData({
        notices,
        unreadCount: notices.filter(n => !n.read).length
      });
    } catch (e) {}
  },

  toggleSelect(e) {
    const index = e.currentTarget.dataset.index;
    const cartItems = [...this.data.cartItems];
    cartItems[index].checked = !cartItems[index].checked;
    this.saveCartData(cartItems);
    this.setData({ cartItems });
    this.calculateTotal();
  },

  toggleSelectAll() {
    const selectAll = !this.data.selectAll;
    const cartItems = this.data.cartItems.map(item => ({
      ...item,
      checked: selectAll
    }));
    this.saveCartData(cartItems);
    this.setData({ selectAll, cartItems });
    this.calculateTotal();
  },

  decreaseQuantity(e) {
    const index = e.currentTarget.dataset.index;
    const cartItems = [...this.data.cartItems];
    if (cartItems[index].quantity > 1) {
      cartItems[index].quantity--;
      this.saveCartData(cartItems);
      this.setData({ cartItems });
      this.calculateTotal();
    }
  },

  increaseQuantity(e) {
    const index = e.currentTarget.dataset.index;
    const cartItems = [...this.data.cartItems];
    if (cartItems[index].quantity < cartItems[index].stock) {
      cartItems[index].quantity++;
      this.saveCartData(cartItems);
      this.setData({ cartItems });
      this.calculateTotal();
    } else {
      wx.showToast({ title: '库存不足', icon: 'none' });
    }
  },

  deleteItem(e) {
    const index = e.currentTarget.dataset.index;
    const item = this.data.cartItems[index];
    wx.showModal({
      title: '确认删除',
      content: `确定删除 "${item.name}" 吗？`,
      success: (res) => {
        if (res.confirm) {
          const cartItems = this.data.cartItems.filter((_, i) => i !== index);
          this.saveCartData(cartItems);
          this.setData({
            cartItems,
            totalCount: cartItems.length + this.data.invalidItems.length
          });
          this.calculateTotal();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  clearInvalidItems() {
    wx.showModal({
      title: '清空失效商品',
      content: '确定清空所有失效商品吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ invalidItems: [], showInvalidTips: false });
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  },

  saveCartData(cartItems) {
    try {
      const dataToSave = cartItems.map(item => ({
        ...item,
        lastPrice: item.price,
        lastStock: item.stock
      }));
      wx.setStorageSync('cartData', dataToSave);
    } catch (e) {}
  },

  calculateTotal() {
    const selectedItems = this.data.cartItems.filter(item => item.checked);
    let totalPrice = 0;
    let originalPrice = 0;
    let totalCommission = 0;

    selectedItems.forEach(item => {
      totalPrice += parseFloat(item.price) * item.quantity;
      originalPrice += parseFloat(item.originalPrice || item.price) * item.quantity;
      if (item.commission) {
        totalCommission += parseFloat(item.commission) * item.quantity;
      }
    });

    const discountAmount = (originalPrice - totalPrice).toFixed(2);

    this.setData({
      totalPrice: totalPrice.toFixed(2),
      originalPrice: originalPrice.toFixed(2),
      discountAmount,
      selectedCount: selectedItems.length,
      totalCommission: totalCommission.toFixed(2),
      selectAll: selectedItems.length === this.data.cartItems.length && this.data.cartItems.length > 0
    });
  },

  showPickupSelector() {
    this.setData({ showPickupSelector: true });
  },

  hidePickupSelector() {
    this.setData({ showPickupSelector: false });
  },

  selectPickupPoint(e) {
    const point = this.data.pickupPoints[e.currentTarget.dataset.index];
    this.setData({
      pickupPoint: point,
      showPickupSelector: false
    });
    wx.showToast({ title: '已选择自提点', icon: 'success' });
  },

  goToAddPickupPoint() {
    wx.navigateTo({ url: '/pages/address/list?type=pickup' });
  },

  showCouponSelector() {
    if (this.data.availableCoupons.length === 0) {
      wx.showToast({ title: '暂无可用优惠券', icon: 'none' });
      return;
    }
    this.setData({ showCouponSelector: true });
  },

  hideCouponSelector() {
    this.setData({ showCouponSelector: false });
  },

  selectCoupon(e) {
    const coupon = this.data.availableCoupons[e.currentTarget.dataset.index];
    const totalPrice = parseFloat(this.data.totalPrice);
    if (coupon.minAmount && totalPrice < coupon.minAmount) {
      wx.showToast({ title: `满${coupon.minAmount}元可用`, icon: 'none' });
      return;
    }
    this.setData({
      selectedCoupon: coupon,
      showCouponSelector: false
    });
    this.applyCoupon();
  },

  removeCoupon() {
    this.setData({ selectedCoupon: null });
    this.calculateTotal();
    wx.showToast({ title: '已取消优惠券', icon: 'success' });
  },

  applyCoupon() {
    if (!this.data.selectedCoupon) return;
    const coupon = this.data.selectedCoupon;
    let totalPrice = parseFloat(this.data.totalPrice);
    let discount = 0;

    if (coupon.type === 'discount') {
      discount = totalPrice * (1 - coupon.discount / 100);
    } else if (coupon.type === 'cash') {
      discount = Math.min(coupon.value, totalPrice);
    }

    const finalPrice = (totalPrice - discount).toFixed(2);
    this.setData({
      totalPrice: finalPrice,
      discountAmount: (parseFloat(this.data.discountAmount) + discount).toFixed(2)
    });
    wx.showToast({ title: `优惠 ¥${discount.toFixed(2)}`, icon: 'success' });
  },

  toggleNoticePanel() {
    this.setData({ showNoticePanel: !this.data.showNoticePanel });
    if (this.data.showNoticePanel) {
      const notices = this.data.notices.map(n => ({ ...n, read: true }));
      this.setData({ notices, unreadCount: 0 });
      wx.setStorageSync('cartNotices', notices);
    }
  },

  getCartItemById(productId) {
    return this.data.cartItems.find(item => item.productId === productId);
  },

  addToCart(productInfo) {
    try {
      let cartData = wx.getStorageSync('cartData') || [];
      const existingIndex = cartData.findIndex(item => item.productId === productInfo.productId);

      if (existingIndex > -1) {
        cartData[existingIndex].quantity += productInfo.quantity || 1;
      } else {
        cartData.push({
          ...productInfo,
          id: Date.now(),
          checked: true,
          lastPrice: productInfo.price,
          lastStock: productInfo.stock
        });
      }

      wx.setStorageSync('cartData', cartData);
      this.refreshCartData();
      wx.showToast({ title: '已加入购物车', icon: 'success' });
    } catch (e) {
      console.error('加入购物车失败', e);
    }
  },

  goShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  checkout() {
    const selectedItems = this.data.cartItems.filter(item => item.checked);

    if (selectedItems.length === 0) {
      wx.showToast({ title: '请选择商品', icon: 'none' });
      return;
    }

    const invalidSelected = selectedItems.filter(item => item.stockStatus === 'out' || item.stockStatus === 'offline');
    if (invalidSelected.length > 0) {
      wx.showToast({ title: '请移除失效商品', icon: 'none' });
      return;
    }

    if (!this.data.pickupPoint || this.data.pickupPoint.address === '请选择自提点') {
      wx.showModal({
        title: '提示',
        content: '请先选择自提点',
        confirmText: '去选择',
        success: (res) => {
          if (res.confirm) {
            this.goToAddPickupPoint();
          }
        }
      });
      return;
    }

    const orderData = {
      items: selectedItems,
      pickupPoint: this.data.pickupPoint,
      coupon: this.data.selectedCoupon,
      totalPrice: this.data.totalPrice,
      originalPrice: this.data.originalPrice,
      discountAmount: this.data.discountAmount,
      commission: this.data.isLeader ? this.data.totalCommission : '0.00'
    };

    wx.setStorageSync('pendingOrder', orderData);

    wx.navigateTo({
      url: '/pages/order/confirm'
    });
  },

  onShareAppMessage() {
    return {
      title: '我的购物车',
      path: '/pages/cart/index?from=share',
      imageUrl: this.data.cartItems[0]?.image || ''
    };
  }
});