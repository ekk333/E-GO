const app = getApp();

Page({
  data: {
    filteredProducts: [],
    currentPage: 1,
    pageSize: 14,
    isLoading: false,
    isRefreshing: false,
    hasMore: true,
    showSpec: false,
    selectedProduct: null,
    selectedPrice: 0,
    selectedStock: 0,
    selectedSpecs: [],
    quantity: 1,
    buttonStates: {}
  },

  onLoad() {
    this.loadProducts();
  },

  onShow() {
    if (this.data.filteredProducts.length === 0) {
      this.loadProducts();
    }
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 5 });
    }
  },

  onProductClick(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/product/detail?id=${id}` });
  },

  stopPropagation() {},

  getButtonState(productId, action) {
    const key = `${productId}_${action}`;
    return this.data.buttonStates[key] || 'normal';
  },

  setButtonState(productId, action, state) {
    const key = `${productId}_${action}`;
    this.setData({ [`buttonStates.${key}`]: state });
  },

  onBuyNow(e) {
    const product = e.currentTarget.dataset.product;
    const state = this.getButtonState(product.id, 'buy');
    if (state !== 'normal') return;

    this.setButtonState(product.id, 'buy', 'loading');

    setTimeout(() => {
      this.setData({
        showSpec: true,
        selectedProduct: product,
        selectedPrice: product.groupPrice || product.retailPrice,
        selectedStock: product.stock,
        selectedSpecs: product.spec ? [product.spec] : [],
        quantity: 1,
        currentAction: 'buy'
      });
      this.setButtonState(product.id, 'buy', 'normal');
    }, 200);
  },

  onStartGroup(e) {
    const product = e.currentTarget.dataset.product;
    const state = this.getButtonState(product.id, 'group');
    if (state !== 'normal') return;

    if (!product.groupPrice) {
      wx.showToast({ title: '该商品不支持团购', icon: 'none' });
      return;
    }

    this.setButtonState(product.id, 'group', 'loading');

    setTimeout(() => {
      this.initiateGroupBuy(product);
    }, 200);
  },

  initiateGroupBuy(product) {
    const orderData = {
      products: [{
        id: product.id,
        name: product.name,
        price: product.groupPrice,
        specs: [product.spec],
        quantity: 1,
        type: 'group'
      }],
      totalPrice: product.groupPrice,
      orderType: 'group'
    };

    this.setButtonState(product.id, 'group', 'success');

    setTimeout(() => {
      this.setButtonState(product.id, 'group', 'normal');
      wx.navigateTo({
        url: `/pages/order/confirm?data=${encodeURIComponent(JSON.stringify(orderData))}`
      });
    }, 300);
  },

  closeSpecPopup() {
    this.setData({
      showSpec: false,
      selectedProduct: null,
      quantity: 1,
      currentAction: null
    });
  },

  decreaseQuantity() {
    if (this.data.quantity > 1) {
      this.setData({ quantity: this.data.quantity - 1 });
    }
  },

  increaseQuantity() {
    if (this.data.quantity < this.data.selectedStock) {
      this.setData({ quantity: this.data.quantity + 1 });
    }
  },

  onConfirmBuy() {
    const { selectedProduct, quantity, selectedPrice, currentAction } = this.data;
    if (!selectedProduct) return;

    const productId = selectedProduct.id;
    const action = currentAction || 'buy';
    this.setButtonState(productId, action, 'loading');

    setTimeout(() => {
      const orderData = {
        products: [{
          id: selectedProduct.id,
          name: selectedProduct.name,
          price: selectedPrice,
          specs: selectedProduct.spec ? [selectedProduct.spec] : [],
          quantity: quantity,
          type: 'retail'
        }],
        totalPrice: (selectedPrice * quantity).toFixed(2),
        orderType: 'retail'
      };

      this.setButtonState(productId, action, 'success');

      setTimeout(() => {
        this.closeSpecPopup();
        this.setButtonState(productId, action, 'normal');
        wx.navigateTo({
          url: `/pages/order/confirm?data=${encodeURIComponent(JSON.stringify(orderData))}`
        });
      }, 200);
    }, 300);
  },

  loadProducts() {
    this.setData({ isLoading: true });

    const allProducts = app.globalData.goodThingsProducts || [];
    const start = (this.data.currentPage - 1) * this.data.pageSize;
    const end = start + this.data.pageSize;
    const newProducts = allProducts.slice(start, end);

    const updatedProducts = this.data.currentPage === 1
      ? newProducts
      : [...this.data.filteredProducts, ...newProducts];

    this.setData({
      filteredProducts: updatedProducts,
      isLoading: false,
      isRefreshing: false,
      hasMore: end < allProducts.length
    });
  },

  onScrollToLower() {
    if (!this.data.isLoading && this.data.hasMore) {
      this.setData({ currentPage: this.data.currentPage + 1 });
      this.loadProducts();
    }
  },

  onRefresh() {
    this.setData({
      isRefreshing: true,
      currentPage: 1,
      hasMore: true
    });
    this.loadProducts();
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});