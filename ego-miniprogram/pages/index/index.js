const api = require('../../api/index');

Page({
  data: {
    displayProducts: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    isInitialLoading: false,
    isRefreshing: false,
    isLoadingMore: false,
    loadError: false,
    errorMsg: '',
    announcements: [
      { id: 1, title: '🎉 新品上线！全场8折优惠，限时3天！' },
      { id: 2, title: '📢 重要通知：本周配送延迟1天，请谅解' },
      { id: 3, title: '🔥 爆款商品补货中，即将恢复供应' },
      { id: 4, title: '💰 邀请好友得优惠券，双方各得50元' }
    ],
    searchKey: '',
    searchResults: [],
    isSearching: false
  },

  onLoad(options) {
    if (options.search) {
      const searchKey = decodeURIComponent(options.search);
      this.setData({ searchKey });
      this.doSearch(searchKey);
    } else {
      this.loadProducts();
    }
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      });
    }
  },

  loadProducts() {
    if (this.data.isInitialLoading) return;

    this.setData({ isInitialLoading: true, loadError: false });

    try {
      const app = getApp();
      const allProducts = app.globalData.homepageProducts || [];

      const start = (this.data.page - 1) * this.data.pageSize;
      const end = start + this.data.pageSize;
      const products = allProducts.slice(start, end);

      this.setData({
        displayProducts: products,
        isInitialLoading: false,
        hasMore: end < allProducts.length
      });
    } catch (err) {
      this.setData({
        isInitialLoading: false,
        loadError: true,
        errorMsg: err.message || '加载失败，请重试'
      });
    }
  },

  onPullDownRefresh() {
    this.setData({ isRefreshing: true, page: 1 });

    setTimeout(() => {
      if (this.data.searchKey) {
        this.doSearch(this.data.searchKey);
      } else {
        this.loadProducts();
      }
      this.setData({ isRefreshing: false });
      wx.stopPullDownRefresh();
    }, 500);
  },

  onScrollToLower() {
    if (this.data.isLoadingMore || !this.data.hasMore || this.data.searchKey) return;

    this.setData({ isLoadingMore: true, page: this.data.page + 1 });

    setTimeout(() => {
      this.loadMoreProducts();
    }, 300);
  },

  loadMoreProducts() {
    const app = getApp();
    const allProducts = app.globalData.homepageProducts || [];
    const start = (this.data.page - 1) * this.data.pageSize;
    const end = start + this.data.pageSize;
    const newProducts = allProducts.slice(start, end);

    if (newProducts.length > 0) {
      this.setData({
        displayProducts: [...this.data.displayProducts, ...newProducts],
        hasMore: end < allProducts.length,
        isLoadingMore: false
      });
    } else {
      this.setData({
        hasMore: false,
        isLoadingMore: false
      });
    }
  },

  retryLoad() {
    this.setData({ page: 1 });
    if (this.data.searchKey) {
      this.doSearch(this.data.searchKey);
    } else {
      this.loadProducts();
    }
  },

  onSearchInput(e) {
    const searchKey = e.detail.value;
    this.setData({ searchKey });

    if (searchKey) {
      this.doSearch(searchKey);
    } else {
      this.setData({ searchResults: [] });
    }
  },

  onSearchFocus() {
  },

  doSearch(keyword) {
    this.setData({ isSearching: true });

    const app = getApp();
    const allProducts = app.globalData.homepageProducts || [];

    const filtered = allProducts.filter(p =>
      p.name.toLowerCase().includes(keyword.toLowerCase())
    );

    const results = filtered.map(p => ({
      ...p,
      color: p.color || this.generateColor(p.name)
    }));

    this.setData({
      searchResults: results,
      isSearching: false
    });
  },

  onClearInput() {
    this.setData({
      searchKey: '',
      searchResults: []
    });
  },

  generateColor(name) {
    const colors = ['#FFB6C1', '#87CEEB', '#98FB98', '#DDA0DD', '#F0E68C', '#ADD8E6'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = ((hash << 5) - hash) + name.charCodeAt(i);
      hash = hash & hash;
    }
    return colors[Math.abs(hash) % colors.length];
  },

  onAnnouncementTap(e) {
    const { id } = e.currentTarget.dataset;
    const announcement = this.data.announcements.find(a => a.id === id);
    if (announcement) {
      wx.showModal({
        title: '公告详情',
        content: announcement.title,
        showCancel: false
      });
    }
  },

  onProductClick(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    });
  }
});
