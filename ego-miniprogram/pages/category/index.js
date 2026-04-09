const app = getApp();

const CATEGORY_NAMES = {
  1: '生鲜果蔬',
  2: '油盐酱醋',
  3: '日常快消',
  4: '鞋服箱包',
  5: '家用电器',
  6: '家居装饰',
  7: '建材五金',
  8: '厨卫套件'
};

Page({
  data: {
    products: [],
    activeCategory: 1,
    currentCategoryName: '生鲜果蔬',
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    isLoading: false,
    isRefreshing: false,
    isError: false,
    errorMsg: '',
    hasMore: true
  },

  onLoad() {
    this.loadProducts();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  loadProducts() {
    if (this.data.isLoading) return;
    this.setData({ isLoading: true, isError: false, errorMsg: '' });

    const categoryId = this.data.activeCategory;
    const categoryProducts = app.globalData.categoryProducts[categoryId] || [];

    const sortedProducts = [...categoryProducts].sort((a, b) => b.sales - a.sales);
    const pageSize = this.data.pageSize;
    const start = (this.data.currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageProducts = sortedProducts.slice(start, end);

    const newProducts = this.data.currentPage === 1 ? pageProducts : [...this.data.products, ...pageProducts];

    this.setData({
      products: newProducts,
      totalCount: sortedProducts.length,
      isLoading: false,
      isRefreshing: false,
      isError: false,
      errorMsg: '',
      hasMore: end < sortedProducts.length
    });
  },

  onRefresh() {
    if (this.data.isRefreshing) return;
    this.setData({ isRefreshing: true, currentPage: 1, hasMore: true });
    this.loadProducts();
  },

  onScrollToLower() {
    if (!this.data.isLoading && this.data.hasMore) {
      this.setData({ currentPage: this.data.currentPage + 1 });
      this.loadProducts();
    }
  },

  selectCategory(e) {
    const index = e.currentTarget.dataset.index;
    if (index !== this.data.activeCategory) {
      this.setData({
        activeCategory: index,
        currentCategoryName: CATEGORY_NAMES[index],
        currentPage: 1,
        hasMore: true,
        products: [],
        isError: false,
        errorMsg: ''
      });
      this.loadProducts();
    }
  },

  onRetry() {
    this.loadProducts();
  },

  onProductClick(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/product/detail?id=${productId}`
    });
  }
});